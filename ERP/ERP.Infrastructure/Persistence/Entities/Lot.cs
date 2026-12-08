using ERP.Domain.ValueObjects.Lots.Enums;

namespace ERP.Infrastructure.Persistence.Entities
{
    public class Lot
    {
        public Guid Id { get; set; }

        public string Number { get; set; } = null!;

        public DateTime CreatedAt { get; set; }

        public LotType Type { get; set; }

        public ICollection<Lot> ParentLots { get; set; }
            = new List<Lot>();

        public ICollection<Lot> ChildLots { get; set; }
            = new List<Lot>();

        public ICollection<Shipment> Shipments { get; set; }
            = new List<Shipment>();
    }
}
