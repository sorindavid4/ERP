using ERP.Application.Slaughters.DTOs;
using FluentValidation;

namespace ERP.Application.Slaughters.Validators
{
    public class CarcassValidator
    : AbstractValidator<CarcassRequest>
    {
        public CarcassValidator()
        {
            RuleFor(x => x.Weight)
                .GreaterThan(0)
                .WithMessage("Carcass weight must be greater than 0.");
        }
    }
}
