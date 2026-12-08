namespace ERP.Infrastructure.Persistence.Entities
{
    public class Supplier
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = null!;

        public string? TaxIdentificationNumber { get; set; }

        public string? RegistrationNumber { get; set; }

        public string? Address { get; set; }

        public string? PhoneNumber { get; set; }

        public ICollection<Shipment> Shipments { get; set; }
            = new List<Shipment>();
    }
}
