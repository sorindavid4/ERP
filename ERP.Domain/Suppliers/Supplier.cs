using ERP.Domain.Shipments;

namespace ERP.Domain.Suppliers
{
    public class Supplier
    {
        public Guid Id { get; private set; }

        public string Name { get; private set; } = null!;

        public string? TaxIdentificationNumber { get; private set; }

        public string? RegistrationNumber { get; private set; }

        public string? Address { get; private set; }

        public string? PhoneNumber { get; private set; }

        public ICollection<Shipment> Shipments { get; private set; }
            = new List<Shipment>();

    }
}
