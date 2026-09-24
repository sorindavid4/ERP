using ERP.Domain.Animals;
using ERP.Domain.Lots;
using ERP.Domain.Suppliers;

namespace ERP.Domain.Shipments
{
    public class Shipment
    {
        public Guid Id { get; private set; }

        public Guid SupplierId { get; private set; }
        public Guid LotId { get; private set; }

        public DateTime ArrivalDate { get; private set; }
        public DateTime? DepartureDate { get; private set; }

        public string DriverName { get; private set; } = null!;

        public string? VehicleRegistrationNumber { get; private set; }

        public string? DocumentNumber { get; private set; }
        public Supplier Supplier { get; private set; } = null!;

        public Lot Lot { get; private set; } = null!;

        public ICollection<Animal> Animals { get; private set; }
            = new List<Animal>();
    }
}
