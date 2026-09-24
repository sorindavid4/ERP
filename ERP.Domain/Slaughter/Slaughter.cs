using ERP.Domain.Animals;
using ERP.Domain.Lots;

namespace ERP.Domain.Slaughter
{
    public class Slaughter
    {
        public Guid Id { get; private set; }

        public Guid LotId { get; private set; }

        public DateTime SlaughterDate { get; private set; }

        public Lot Lot { get; private set; } = null!;

        public ICollection<Animal> Animals { get; private set; }
            = new List<Animal>();

        public ICollection<Carcass> Carcasses { get; private set; }
            = new List<Carcass>();
    }
}
