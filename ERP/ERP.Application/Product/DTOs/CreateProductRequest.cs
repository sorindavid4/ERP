using ERP.Domain.ValueObjects.Products.Enums;

namespace ERP.Application.Product.DTOs
{
    public class CreateProductRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? Description { get; set; }
        public UnitOfMeasure UnitOfMeasure { get; set; }
    }
}
