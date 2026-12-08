
namespace ERP.Application.Reports.Slaughter;

public class SlaughterShipmentReportDto
{
    public Guid ShipmentId { get; set; }

    public string SupplierName { get; set; } = string.Empty;

    public int AnimalsCount { get; set; }

    public decimal LiveWeight { get; set; }

    public decimal BuyingPrice { get; set; }

    public decimal Cost { get; set; } //shipment cost calculated for animals count
    public decimal OtherCosts { get; set; } //shipment cost calculated for animals count

    public decimal AcquisitionCost { get; set; }
}
