using ERP.Application.Auth.DTOs;

namespace ERP.Application.Auth.Interfaces;

public interface IAdminService
{
    Task<bool> IsActiveSuperAdminAsync(Guid? userId);
    Task<IReadOnlyList<AdminDto>> GetAllAsync();
}
