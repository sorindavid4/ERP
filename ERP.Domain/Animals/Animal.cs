using ERP.Domain.Animals.Enums;
using ERP.Domain.Shipments;

namespace ERP.Domain.Animals
{
    public class Animal
    {
        public Guid Id { get; private set; }

        public Guid ShipmentId { get; private set; }

        public AnimalStatus Status { get; private set; }

        public decimal? LiveWeight { get; private set; }

        public DateTime ReceivedAt { get; private set; }

        public DateTime? SlaughteredAt { get; private set; }

        public DateTime? DeadAt { get; private set; }

        public Shipment Shipment { get; private set; } = null!;

        public Guid? SlaughterId { get; private set; }

        public Slaughter.Slaughter? Slaughter { get; private set; }

    }
}
