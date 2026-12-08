using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public class CarcassDto : UpdateCarcassRequest
{
    public Guid Id { get; set; }
    public Guid SlaughterId { get; set; }
    public string SlaughterLotNumber { get; set; } = "";
    public DateTime SlaughterDate { get; set; }
    public Guid LotId { get; set; }
    public string LotNumber { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public CarcassStatus Status { get; set; }
    public decimal InitialWeight => Weight;
    public decimal ConsumedWeight { get; set; }
    public decimal AvailableWeight => Weight - ConsumedWeight;
}
