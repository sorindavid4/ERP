using ERP.Domain.Animals;
using ERP.Domain.Lots;
using System;

namespace ERP.Domain.Slaughter
{
    public class Carcass
    {
        public Guid Id { get; private set; }

        public Guid AnimalId { get; private set; }
        public Guid LotId { get; private set;}

        public Guid SlaughterId { get; private set; }

        public decimal Weight { get; private set; }

        public DateTime CreatedAt { get; private set; }

        public Animal Animal { get; private set; } = null!;

        public Slaughter Slaughter { get; private set; } = null!;
        public Lot Lot { get; private set; } = null!;
    }
}
