using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Slaughters.DTOs
{
    public class CarcassResponse
    {
        public Guid Id { get; set; }

        public Guid LotId { get; set; }

        public string LotNumber { get; set; } = null!;

        public decimal Weight { get; set; }
        public decimal Price { get; set; }

        public DateTime CreatedAt { get; set; }
        public CarcassStatus Status { get; set; }
    }
}
