namespace ERP.Infrastructure.Persistence.Entities
{
    public class Cutting
    {
        public Guid Id { get; set; }

        public Guid LotId { get; set; }

        public DateTime CuttingDate { get; set; }

        public DateTime CreatedAt { get; set; }

        public string? Notes { get; set; }

        public Lot Lot { get; set; } = null!;

        public ICollection<CuttingCarcass> CuttingCarcasses { get; set; }
            = new List<CuttingCarcass>();

        public ICollection<CuttingOutput> Outputs { get; set; }
            = new List<CuttingOutput>();
    }
}