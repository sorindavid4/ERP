using ERP.Application.Auth.DTOs;
using ERP.Application.Auth.Interfaces;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class AdminInvitationService(
    AppDbContext db,
    UserManager<ApplicationUser> users,
    IAdminService admins,
    IAdminInvitationEmailSender emailSender) : IAdminInvitationService
{
    private const string InvitationPurpose = "ERP.AdminInvitation";

    public async Task<AdminInvitationResult> InviteAsync(Guid? requesterId, InviteAdminRequest request)
    {
        if (!await admins.IsActiveSuperAdminAsync(requesterId))
            return new(AdminInvitationStatus.Forbidden);
        if (!emailSender.IsConfigured)
            return new(AdminInvitationStatus.EmailUnavailable, "Trimiterea invitațiilor nu este configurată.");

        await using var transaction = await db.Database.BeginTransactionAsync();
        await LockInvitationsAsync();
        var user = await users.FindByEmailAsync(request.Email);
        if (user != null && !await IsPendingInvitationAsync(user))
            return new(AdminInvitationStatus.AccountAlreadyExists, "Există deja un cont pentru această adresă de e-mail.");

        IdentityResult result;
        if (user == null)
        {
            user = new ApplicationUser
            {
                Id = Guid.NewGuid(), Email = request.Email, UserName = request.Email, IsActive = false
            };
            result = await users.CreateAsync(user);
        }
        else
        {
            // Resending invalidates every older invitation for this account.
            result = await users.UpdateSecurityStampAsync(user);
        }

        if (!result.Succeeded) return IdentityFailure(result);
        var token = await users.GenerateUserTokenAsync(user, TokenOptions.DefaultProvider, InvitationPurpose);
        if (!await emailSender.TrySendAsync(user.Email!, token))
            return new(AdminInvitationStatus.EmailUnavailable, "Invitația nu a putut fi trimisă. Încearcă din nou.");

        await transaction.CommitAsync();
        return new(AdminInvitationStatus.Succeeded, "Invitația a fost trimisă. Linkul este valabil 24 de ore.");
    }

    public async Task<AdminInvitationResult> AcceptAsync(AcceptAdminInvitationRequest request)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await LockInvitationsAsync();
        var user = await users.FindByEmailAsync(request.Email);
        if (user == null || !await IsPendingInvitationAsync(user) ||
            !await users.VerifyUserTokenAsync(user, TokenOptions.DefaultProvider, InvitationPurpose, request.Token))
            return new(AdminInvitationStatus.InvalidInvitation, "Invitația este invalidă, expirată sau a fost deja folosită.");

        var result = await users.AddPasswordAsync(user, request.Password);
        if (!result.Succeeded) return IdentityFailure(result);
        result = await users.AddToRoleAsync(user, "Administrator");
        if (!result.Succeeded) return IdentityFailure(result);
        user.IsActive = true;
        user.EmailConfirmed = true;
        result = await users.UpdateAsync(user);
        if (!result.Succeeded) return IdentityFailure(result);
        await transaction.CommitAsync();
        return new(AdminInvitationStatus.Succeeded, "Contul de administrator a fost activat. Te poți autentifica.");
    }

    private async Task<bool> IsPendingInvitationAsync(ApplicationUser user) =>
        !user.IsActive && !await users.HasPasswordAsync(user) && (await users.GetRolesAsync(user)).Count == 0;

    private Task LockInvitationsAsync() => db.Database.ExecuteSqlRawAsync("""
        DECLARE @result int;
        EXEC @result = sys.sp_getapplock @Resource = N'ERP.AdminInvitations',
            @LockMode = N'Exclusive', @LockOwner = N'Transaction', @LockTimeout = 15000;
        IF @result < 0 THROW 51000, 'Could not acquire invitation lock.', 1;
        """);

    private static AdminInvitationResult IdentityFailure(IdentityResult result) =>
        new(AdminInvitationStatus.ValidationFailed, Errors: result.Errors.Select(error => error.Description).ToArray());
}
