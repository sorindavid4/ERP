
using ERP.Domain.Lots.Enums;

namespace ERP.Domain.Lots
{
    public class Lot
    {
        public Guid Id { get; private set; }

        public string Number { get; private set; } = null!;

        public ICollection<Lot> ParentLots { get; private set; } = new List<Lot>();

        public ICollection<Lot> ChildLots { get; private set; } = new List<Lot>();

        public DateTime CreatedAt { get; private set; }
        public LotType Type { get; private set; }
    }
}
