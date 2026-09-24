namespace ERP.Infrastructure.Persistence.Entities
{
    public class SupplierEntity
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = null!;

        public string? TaxIdentificationNumber { get; set; }

        public string? RegistrationNumber { get; set; }

        public string? Address { get; set; }

        public string? PhoneNumber { get; set; }

        public ICollection<ShipmentEntity> Shipments { get; set; }
            = new List<ShipmentEntity>();
    }
}
