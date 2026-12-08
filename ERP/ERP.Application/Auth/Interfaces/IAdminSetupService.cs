using ERP.Application.Auth.DTOs;

namespace ERP.Application.Auth.Interfaces;

public interface IAdminSetupService
{
    Task<AdminSetupResult> CreateAdminAsync(string email, string password, string suppliedSecret);
}

