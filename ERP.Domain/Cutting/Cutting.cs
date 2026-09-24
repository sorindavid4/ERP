using ERP.Domain.Lots;

namespace ERP.Domain.Cutting
{
    public class Cutting
    {
        public Guid Id { get; private set; }

        public Guid LotId { get; private set; }

        public DateTime CuttingDate { get; private set; }

        public Lot Lot { get; private set; } = null!;

        public ICollection<CuttingCarcass> Carcasses { get; private set; }
            = new List<CuttingCarcass>();

        public ICollection<CuttingProduct> Products { get; private set; }
            = new List<CuttingProduct>();
    }
}
