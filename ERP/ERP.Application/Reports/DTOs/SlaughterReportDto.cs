namespace ERP.Application.Reports.Slaughter;

public class SlaughterReportDto
{
    public Guid SlaughterId { get; set; }

    public DateTime SlaughterDate { get; set; }

    public decimal LiveWeight { get; set; }

    public decimal CarcassWeight { get; set; }

    public decimal HeadWeight { get; set; }

    public decimal LegsWeight { get; set; }

    public decimal JowlWeight { get; set; }

    public decimal OrgansWeight { get; set; }

    public decimal TotalRecoveredWeight { get; set; }

    public decimal UnaccountedWeight { get; set; }

    public decimal CarcassYieldPercentage { get; set; }

    public decimal TotalRecoveryPercentage { get; set; }

    // Shipment-derived cost: animals + allocated transport + other shipment costs.
    public decimal AcquisitionCost { get; set; }

    public decimal DsvCost { get; set; }

    public decimal SalariesCost { get; set; }

    // AcquisitionCost + DsvCost + SalariesCost; basis for the per-kg averages.
    public decimal TotalCost { get; set; }

    public decimal AverageCostPerLiveKg { get; set; }

    public decimal AverageCostPerCarcassKg { get; set; }

    public decimal CarcassPrice { get; set; }

    public int AnimalsCount { get; set; }

    public int CarcassesCount { get; set; }

    public List<SlaughterShipmentReportDto> Shipments { get; set; }
        = new();
}
