namespace ERP.Application.Slaughters.DTOs
{
    public class CarcassRequest
    {
        public decimal Weight { get; set; }
        public decimal LegsWeight { get; set; }
        public decimal HeadWeight { get; set; }
        public decimal JowlWeight { get; set; }
        public decimal OrgansWeight { get; set; }
        public decimal Price { get; set; }
    }
}
