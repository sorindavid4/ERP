using ERP.Domain.Entities;

namespace ERP.Infrastructure.Persistence.Entities
{
    public class CuttingOutput
    {
        public Guid Id { get; set; }

        public Guid CuttingId { get; set; }

        public Guid ProductId { get; set; }

        public decimal Quantity { get; set; }
        public decimal Weight { get; set; }
        
        public decimal PriceAtTimeOfCut { get; set; }

        public Cutting Cutting { get; set; } = null!;

        public Product Product { get; set; } = null!;
    }
}