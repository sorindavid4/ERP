using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public class CarcassFilters
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 25;
    public Guid? SlaughterId { get; set; }
    public string? SlaughterLotNumber { get; set; }
    public DateTime? SlaughterDateFrom { get; set; }
    public DateTime? SlaughterDateTo { get; set; }
    public CarcassStatus? CarcassStatus { get; set; }
    public bool OnlyAvailableWeight { get; set; }
    public Guid? ShipmentId { get; set; }
    public Guid? SupplierId { get; set; }
}
