namespace ERP.Application.Shipments.DTOs
{
    public class ReceiveShipmentRequest
    {
        public Guid SupplierId { get; set; }

        public string DriverName { get; set; } = null!;

        public DateTime ArrivalDate { get; set; }

        public string? VehicleRegistrationNumber { get; set; }

        public string? DocumentNumber { get; set; }

        public int AnimalsCount { get; set; }

        public decimal AnimalsLiveWeight { get; set; }
        public decimal BuyingPrice { get; set; }
        public decimal Cost { get; set; }
        public decimal OtherCosts { get; set; }
    }
}
