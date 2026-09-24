
using ERP.Domain.Products.Enums;

namespace ERP.Domain.Products
{
    public class Product
    {
        public Guid Id { get; private set; }
        public ProductType? Type { get; private set; } = null!;
        public string Name { get; private set; } = null!;
        public UnitOfMeasure UnitOfMeasure { get; private set; }
    }
}
