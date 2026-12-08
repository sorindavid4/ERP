public class AvailableCarcassResponse
{
    public Guid CarcassId { get; set; }

    public Guid SlaughterId { get; set; }

    public string SlaughterLotNumber { get; set; } = string.Empty;

    public DateTime SlaughterDate { get; set; }

    public decimal InitialWeight { get; set; }

    public decimal ConsumedWeight { get; set; }

    public decimal AvailableWeight { get; set; }
}