
using ERP.Api.Filters;
using ERP.Application.Auth.Interfaces;
using ERP.Application.Cutting;
using ERP.Application.Cutting.DTOs;
using ERP.Application.Lots;
using ERP.Application.Products.Interfaces;
using ERP.Application.Reports.Slaughter;
using ERP.Application.Slaughters;
using ERP.Application.Suppliers;
using ERP.Application.Suppliers.Validators;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using ERP.Infrastructure.Reports;
using ERP.Infrastructure.Services;
using FluentValidation;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

// Identity + cookie authentication
builder.Services
    .AddIdentity<ApplicationUser, IdentityRole<Guid>>(options =>
    {
        options.User.RequireUniqueEmail = true;

        options.Password.RequiredLength = 12;
        options.Password.RequireDigit = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireNonAlphanumeric = true;

        options.Lockout.AllowedForNewUsers = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan =
            TimeSpan.FromMinutes(15);

        options.SignIn.RequireConfirmedEmail = false;
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

builder.Services.Configure<DataProtectionTokenProviderOptions>(options =>
    options.TokenLifespan = TimeSpan.FromHours(24));

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "__Host-ERP.Auth";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.Path = "/";

    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = false;

    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = 401;
        return Task.CompletedTask;
    };

    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = 403;
        return Task.CompletedTask;
    };
});

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "__Host-ERP.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.Path = "/";
});

builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("AdminSetup", context =>
        System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
            "initial-admin-setup",
            _ => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

#region services
builder.Services.AddScoped<ISupplierService, SupplierService>();
builder.Services.AddScoped<IAdminSetupService, AdminSetupService>();
builder.Services.AddScoped<IAdminService, AdminService>();
builder.Services.AddScoped<IAdminInvitationService, AdminInvitationService>();
builder.Services.AddScoped<IAdminInvitationEmailSender, AdminInvitationEmailSender>();
builder.Services.AddScoped<ILotNumberService, LotNumberService>();
builder.Services.AddScoped<IShipmentService, ShipmentService>();
builder.Services.AddScoped<ISlaughterService, SlaughterService>();
builder.Services.AddScoped<ISlaughterReportService, SlaughterReportService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<ICuttingService, CuttingService>();
builder.Services.AddScoped<ERP.Application.Carcasses.ICarcassService, CarcassService>();
builder.Services.AddScoped<CarcassExceptionFilter>();
builder.Services.AddScoped<ValidationFilter>();
builder.Services.AddScoped<
    IValidator<CreateCuttingRequest>,
    CreateCuttingRequestValidator>();
#endregion

#region validators
builder.Services.AddValidatorsFromAssemblyContaining<CreateSupplierValidator>();

#endregion

builder.Services.AddControllers(options =>
{
    options.Filters.Add<ValidationFilter>();
});
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Opt-in (used by docker-compose): apply pending EF Core migrations at startup.
if (app.Configuration.GetValue<bool>("Database:MigrateOnStartup"))
{
    using var scope = app.Services.CreateScope();
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseRouting();
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();
app.UseCors("Frontend");

// Protec?ie CSRF pentru toate opera?iunile API
// care pot modifica date.
app.Use(async (context, next) =>
{
    var isApiRequest =
        context.Request.Path.StartsWithSegments("/api");

    var isUnsafeMethod =
        !HttpMethods.IsGet(context.Request.Method) &&
        !HttpMethods.IsHead(context.Request.Method) &&
        !HttpMethods.IsOptions(context.Request.Method);

    if (isApiRequest && isUnsafeMethod)
    {
        var antiforgery = context.RequestServices
            .GetRequiredService<IAntiforgery>();

        var validation = await antiforgery
            .IsRequestValidAsync(context);

        if (!validation)
        {
            context.Response.StatusCode =
                StatusCodes.Status400BadRequest;

            await context.Response.WriteAsJsonAsync(new
            {
                message = "Invalid CSRF token."
            });

            return;
        }
    }

    await next();
});

app.MapControllers();

app.MapFallback("/api/{**path}", () => Results.NotFound());
app.MapFallbackToFile("index.html");


app.Run();

