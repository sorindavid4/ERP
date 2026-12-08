namespace ERP.Application.Suppliers.DTOs
{
    public class SupplierResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = null!;
        public string? TaxIdentificationNumber { get; set; }
        public string? RegistrationNumber { get; set; }
        public string? Address { get; set; }
        public string? PhoneNumber { get; set; }
    }
}
