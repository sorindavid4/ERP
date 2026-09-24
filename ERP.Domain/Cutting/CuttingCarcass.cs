using ERP.Domain.Slaughter;

namespace ERP.Domain.Cutting
{
    public class CuttingCarcass
    {
        public Guid Id { get; private set; }

        public Guid CuttingId { get; private set; }

        public Guid CarcassId { get; private set; }

        public decimal Weight { get; private set; }

        public Cutting Cutting { get; private set; } = null!;

        public Carcass Carcass { get; private set; } = null!;
    }
}
