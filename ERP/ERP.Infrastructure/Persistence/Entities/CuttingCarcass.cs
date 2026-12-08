namespace ERP.Infrastructure.Persistence.Entities
{
    public class CuttingCarcass
    {
        public Guid Id { get; set; }

        public Guid CuttingId { get; set; }

        public Guid CarcassId { get; set; }

        public decimal Weight { get; set; }

        public Cutting Cutting { get; set; } = null!;

        public Carcass Carcass { get; set; } = null!;
    }
}