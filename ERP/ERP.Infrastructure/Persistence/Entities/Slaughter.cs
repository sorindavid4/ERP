namespace ERP.Infrastructure.Persistence.Entities
{
    public class Slaughter
    {
        public Guid Id { get; set; }

        public Guid LotId { get; set; }

        public DateTime SlaughterDate { get; set; }

        public decimal DsvCost { get; set; }

        public decimal SalariesCost { get; set; }

        public Lot Lot { get; set; } = null!;

        public ICollection<SlaughterShipment> SlaughterShipments { get; set; }
        = new List<SlaughterShipment>();

        public ICollection<Carcass> Carcasses { get; set; }
            = new List<Carcass>();
    }
}
