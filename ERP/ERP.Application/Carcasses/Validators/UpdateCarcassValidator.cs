using ERP.Application.Carcasses.DTOs;
using FluentValidation;

namespace ERP.Application.Carcasses.Validators;

public class UpdateCarcassValidator : AbstractValidator<UpdateCarcassRequest>
{
    public UpdateCarcassValidator()
    {
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0).PrecisionScale(18, 2, true);
        RuleFor(x => x.Weight).GreaterThan(0).PrecisionScale(18, 2, true);
        RuleFor(x => x.HeadWeight).GreaterThanOrEqualTo(0).PrecisionScale(18, 2, true);
        RuleFor(x => x.LegsWeight).GreaterThanOrEqualTo(0).PrecisionScale(18, 2, true);
        RuleFor(x => x.JowlWeight).GreaterThanOrEqualTo(0).PrecisionScale(18, 2, true);
        RuleFor(x => x.OrgansWeight).GreaterThanOrEqualTo(0).PrecisionScale(18, 2, true);
    }
}
