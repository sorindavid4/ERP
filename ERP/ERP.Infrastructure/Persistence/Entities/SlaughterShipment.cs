namespace ERP.Infrastructure.Persistence.Entities;

public class SlaughterShipment
{
    public Guid Id { get; set; }
    public Guid SlaughterId { get; set; }

    public Guid ShipmentId { get; set; }

    public int AnimalsCount { get; set; }

    public decimal LiveWeight { get; set; }

    public Slaughter Slaughter { get; set; } = null!;

    public Shipment Shipment { get; set; } = null!;
}