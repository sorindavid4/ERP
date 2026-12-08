using ERP.Application.Carcasses.DTOs;
using ERP.Application.Cutting.DTOs;

namespace ERP.Application.Carcasses;

public interface ICarcassService
{
    Task<CarcassPage> GetAllAsync(CarcassFilters filters, CancellationToken ct = default);
    Task<CarcassDetailsDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<AvailableCarcassResponse>> GetAvailableAsync(CancellationToken ct = default);
    Task<bool> UpdateAsync(Guid id, UpdateCarcassRequest request, CancellationToken ct = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken ct = default);
}
