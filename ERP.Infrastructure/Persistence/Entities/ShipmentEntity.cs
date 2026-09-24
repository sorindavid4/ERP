namespace ERP.Infrastructure.Persistence.Entities
{
    public class ShipmentEntity
    {
        public Guid Id { get; set; }

        public Guid SupplierId { get; set; }

        public Guid LotId { get; set; }

        public DateTime ArrivalDate { get; set; }

        public DateTime? DepartureDate { get; set; }

        public string DriverName { get; set; } = null!;

        public string? VehicleRegistrationNumber { get; set; }

        public string? DocumentNumber { get; set; }

        public SupplierEntity Supplier { get; set; } = null!;

        public LotEntity Lot { get; set; } = null!;
    }
}
