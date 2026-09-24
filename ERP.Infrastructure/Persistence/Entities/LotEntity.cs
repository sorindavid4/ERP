using ERP.Domain.Lots.Enums;

namespace ERP.Infrastructure.Persistence.Entities
{
    public class LotEntity
    {
        public Guid Id { get; set; }

        public string Number { get; set; } = null!;

        public DateTime CreatedAt { get; set; }

        public LotType Type { get; set; }

        public ICollection<LotEntity> ParentLots { get; set; }
            = new List<LotEntity>();

        public ICollection<LotEntity> ChildLots { get; set; }
            = new List<LotEntity>();

        public ICollection<ShipmentEntity> Shipments { get; set; }
            = new List<ShipmentEntity>();
    }
}
