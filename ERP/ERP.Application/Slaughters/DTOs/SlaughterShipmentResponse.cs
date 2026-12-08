namespace ERP.Application.Slaughters.DTOs
{
    public class SlaughterShipmentResponse
    {
        public Guid ShipmentId { get; set; }

        public string ShipmentLotNumber { get; set; } = null!;

        public int AnimalsCount { get; set; }

        public decimal LiveWeight { get; set; }
    }
}
