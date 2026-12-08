namespace ERP.Application.Slaughters.DTOs
{
    public class SlaughterShipmentRequest
    {
        public Guid ShipmentId { get; set; }

        public int AnimalsCount { get; set; }

        public decimal LiveWeight { get; set; }
    }
}
