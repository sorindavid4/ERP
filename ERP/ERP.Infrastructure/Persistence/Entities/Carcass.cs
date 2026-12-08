using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Infrastructure.Persistence.Entities
{
    public class Carcass
    {
        public Guid Id { get; set; }

        public Guid LotId { get; set; }
        public Guid SlaughterId { get; set; }

        public decimal Weight { get; set; }
        public decimal Price { get; set;}

        public decimal HeadWeight { get; set; }

        public decimal LegsWeight { get; set; }

        public decimal JowlWeight { get; set; }

        public decimal OrgansWeight { get; set; }

        public DateTime CreatedAt { get; set; }
        
        public CarcassStatus Status { get; set; }

        public Slaughter Slaughter { get; set; } = null!;
        public Lot Lot { get; set; } = null!;

        public ICollection<CuttingCarcass> CuttingCarcasses { get; set; }
    = new List<CuttingCarcass>();
    }
}
