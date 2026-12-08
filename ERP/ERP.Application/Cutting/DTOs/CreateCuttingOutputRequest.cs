namespace ERP.Application.Cutting.DTOs
{
    public class CreateCuttingOutputRequest
    {
        public Guid ProductId { get; set; }

        public decimal Quantity { get; set; }

        public decimal? Weight { get; set; }
    }
}
