using System.Security.Cryptography;
using System.Text;
using ERP.Application.Auth.DTOs;
using ERP.Application.Auth.Interfaces;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ERP.Infrastructure.Services;

public class AdminSetupService(
    IConfiguration configuration,
    AppDbContext db,
    UserManager<ApplicationUser> users,
    RoleManager<IdentityRole<Guid>> roles) : IAdminSetupService
{
    public async Task<AdminSetupResult> CreateAdminAsync(string email, string password, string suppliedSecret)
    {
        var secret = configuration["AdminSetup:Secret"];
        // Disabled by default. Hash both values to compare fixed-length buffers.
        if (string.IsNullOrWhiteSpace(secret) || secret.Length < 32)
            return new(AdminSetupStatus.Disabled);


        if (!CryptographicOperations.FixedTimeEquals(
                SHA256.HashData(Encoding.UTF8.GetBytes(secret)),
                SHA256.HashData(Encoding.UTF8.GetBytes(suppliedSecret))))
            return new(AdminSetupStatus.InvalidSecret);

        await using var transaction = await db.Database.BeginTransactionAsync();
        // A database lock serializes setup across all application instances.
        await db.Database.ExecuteSqlRawAsync("""
            DECLARE @result int;
            EXEC @result = sys.sp_getapplock
                @Resource = N'ERP.InitialAdminSetup',
                @LockMode = N'Exclusive', @LockOwner = N'Transaction',
                @LockTimeout = 15000;
            IF @result < 0 THROW 51000, 'Could not acquire admin setup lock.', 1;
            """);

        if (await db.AdminSetups.AnyAsync())
            return new(AdminSetupStatus.AlreadyCompleted, Message: "Initial administrator setup is already completed.");

        if ((await users.GetUsersInRoleAsync("Administrator")).Count > 0)
        {
            db.AdminSetups.Add(new AdminSetup { CompletedAtUtc = DateTime.UtcNow });
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            return new(AdminSetupStatus.AlreadyCompleted, Message: "An administrator already exists.");
        }

        foreach (var roleName in new[] { "Administrator", "SuperAdmin" })
        {
            if (!await roles.RoleExistsAsync(roleName))
            {
                var roleResult = await roles.CreateAsync(new IdentityRole<Guid>(roleName));
                if (!roleResult.Succeeded)
                    return IdentityFailure(roleResult);
            }
        }

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(), UserName = email, Email = email
        };
        var result = await users.CreateAsync(user, password);
        if (!result.Succeeded)
            return IdentityFailure(result);

        result = await users.AddToRolesAsync(user, new[] { "Administrator", "SuperAdmin" });
        if (!result.Succeeded)
            return IdentityFailure(result);

        db.AdminSetups.Add(new AdminSetup { CompletedAtUtc = DateTime.UtcNow });
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return new(AdminSetupStatus.Created, Email: user.Email);
    }

    private static AdminSetupResult IdentityFailure(IdentityResult result)
        => new(AdminSetupStatus.ValidationFailed, Errors: result.Errors.Select(e => new AdminSetupError(e.Code, e.Description)).ToArray());
}

