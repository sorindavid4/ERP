using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public record CarcassConsumptionDto(Guid CuttingId, string CuttingLotNumber, DateTime CuttingDate, decimal Weight);
