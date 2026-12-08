namespace ERP.Application.Cutting.DTOs
{
    public class CreateCuttingCarcassRequest
    {
        public Guid CarcassId { get; set; }

        public decimal Weight { get; set; }
    }
}
