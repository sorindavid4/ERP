using ERP.Domain.Products;

namespace ERP.Domain.Cutting
{
    public class CuttingProduct
    {
        public Guid Id { get; private set; }

        public Guid CuttingId { get; private set; }

        public Guid ProductId { get; private set; }

        public decimal Quantity { get; private set; }

        public Cutting Cutting { get; private set; } = null!;

        public Product Product { get; private set; } = null!;
    }
}
