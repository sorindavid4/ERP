namespace ERP.Infrastructure.Persistence.Entities
{
    public class Shipment
    {
        public Guid Id { get; set; }

        public Guid SupplierId { get; set; }

        public Guid LotId { get; set; }

        public DateTime ArrivalDate { get; set; }

        public DateTime? DepartureDate { get; set; }

        public string DriverName { get; set; } = null!;

        public string? VehicleRegistrationNumber { get; set; }

        public string? DocumentNumber { get; set; }

        public decimal AnimalsLiveWeight { get; set; }

        public decimal BuyingPrice { get; set; } //per live kg
        public decimal Cost { get; set; } //shipment cost
        public decimal OtherCosts { get; set; } //other costs

        public Supplier Supplier { get; set; } = null!;

        public Lot Lot { get; set; } = null!;
        public ICollection<Animal> Animals { get; set; } = new List<Animal>();
    }
}
