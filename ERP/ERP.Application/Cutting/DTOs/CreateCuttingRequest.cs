namespace ERP.Application.Cutting.DTOs
{
    public class CreateCuttingRequest
    {
        public DateTime CuttingDate { get; set; }

        public string? Notes { get; set; }

        public List<CreateCuttingCarcassRequest> Carcasses { get; set; }
            = new();

        public List<CreateCuttingOutputRequest> Outputs { get; set; }
            = new();
    }
}
