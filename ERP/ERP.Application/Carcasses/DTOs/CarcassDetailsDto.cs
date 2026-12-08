using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public class CarcassDetailsDto : CarcassDto
{
    // Origins belong to the slaughter; no exact allocation to a carcass exists.
    public List<CarcassOriginDto> SlaughterOrigins { get; set; } = new();
    public List<CarcassConsumptionDto> Consumptions { get; set; } = new();
}
