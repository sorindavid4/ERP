using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public record CarcassOriginDto(Guid ShipmentId, string ShipmentLotNumber, Guid SupplierId);
