
namespace ERP.Application.Suppliers.DTOs
{
    public class CreateSupplierRequest
    {
        public string Name { get; set; } = null!;
        public string? TaxIdentificationNumber { get; set; }
        public string? RegistrationNumber { get; set; }
        public string? Address { get; set; }
        public string? PhoneNumber { get; set; }
    }
}
