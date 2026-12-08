using ERP.Domain.ValueObjects.Animals.Enums;

namespace ERP.Infrastructure.Persistence.Entities
{
    public class Animal
    {
        public Guid Id { get; set; }

        public Guid ShipmentId { get; set; }

        public AnimalStatus Status { get; set; }

        public DateTime ReceivedAt { get; set; }
        
        public DateTime? SlaughteredAt { get; set; }

        public Shipment Shipment { get; set; } = null!;

    }
}
