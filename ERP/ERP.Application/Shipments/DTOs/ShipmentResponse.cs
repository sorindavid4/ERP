namespace ERP.Application.Shipments.DTOs
{
    public class ShipmentResponse
    {
        public Guid Id { get; set; }

        public Guid SupplierId { get; set; }

        public string SupplierName { get; set; } = null!;

        public Guid LotId { get; set; }

        public string LotNumber { get; set; } = null!;

        public DateTime ArrivalDate { get; set; }
        public DateTime? DepartureDate { get; set; }

        public string DriverName { get; set; } = null!;

        public string? VehicleRegistrationNumber { get; set; }

        public string? DocumentNumber { get; set; }

        public int AnimalsCount { get; set; }

        public int LiveAnimalsCount { get; set; }

        public int SlaughteredAnimalsCount { get; set; }

        public int DeadAnimalsCount { get; set; }

        public decimal AnimalsLiveWeight { get; set; }
        public decimal BuyingPrice { get; set; }
        public decimal Cost { get; set; }
        public decimal OtherCosts { get; set; }
    }
}
