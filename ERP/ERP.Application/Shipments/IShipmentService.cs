using ERP.Application.Shipments.DTOs;

namespace ERP.Infrastructure.Services;

public interface IShipmentService
{
    Task<IReadOnlyList<ShipmentResponse>> GetAllAsync();

    Task<ShipmentResponse> ReceiveShipmentAsync(
        ReceiveShipmentRequest request);

    Task<ShipmentResponse?> GetByIdAsync(Guid id);

    Task<bool> DeleteAsync(Guid id);

    Task<bool> UpdateAsync(
        Guid id,
        UpdateShipmentRequest request);
}
