namespace ERP.Application.Slaughters.DTOs
{
    public class CreateSlaughterRequest
    {
        public DateTime SlaughterDate { get; set; }

        public decimal DsvCost { get; set; }

        public decimal SalariesCost { get; set; }

        public List<SlaughterShipmentRequest> Shipments { get; set; }
            = new();

        public List<CarcassRequest> Carcasses { get; set; }
            = new();
    }
}
