using ERP.Application.Auth.DTOs;
using ERP.Application.Auth.Interfaces;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Identity;

namespace ERP.Infrastructure.Services;

public class AdminService(UserManager<ApplicationUser> users) : IAdminService
{
    public async Task<bool> IsActiveSuperAdminAsync(Guid? userId)
    {
        if (userId is null) return false;
        var user = await users.FindByIdAsync(userId.Value.ToString());
        return user is { IsActive: true } && await users.IsInRoleAsync(user, "SuperAdmin");
    }

    public async Task<IReadOnlyList<AdminDto>> GetAllAsync()
    {
        var admins = await users.GetUsersInRoleAsync("Administrator");
        var superAdmins = (await users.GetUsersInRoleAsync("SuperAdmin"))
            .Select(user => user.Id).ToHashSet();
        return admins.Select(user => new AdminDto(
            user.Email, superAdmins.Contains(user.Id) ? "SuperAdmin" : "Administrator")).ToArray();
    }
}
