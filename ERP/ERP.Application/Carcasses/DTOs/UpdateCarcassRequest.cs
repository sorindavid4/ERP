using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public class UpdateCarcassRequest
{
    public decimal Price { get; set; }
    public decimal Weight { get; set; }
    public decimal HeadWeight { get; set; }
    public decimal LegsWeight { get; set; }
    public decimal JowlWeight { get; set; }
    public decimal OrgansWeight { get; set; }
}
