using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ERP.Application.Slaughters.DTOs
{
    public class SlaughterResponse
    {
        public Guid Id { get; set; }

        public Guid LotId { get; set; }

        public string LotNumber { get; set; } = null!;

        public DateTime SlaughterDate { get; set; }

        public decimal DsvCost { get; set; }

        public decimal SalariesCost { get; set; }

        public List<SlaughterShipmentResponse> Shipments { get; set; }
            = new();

        public List<CarcassResponse> Carcasses { get; set; }
            = new();
    }
}
