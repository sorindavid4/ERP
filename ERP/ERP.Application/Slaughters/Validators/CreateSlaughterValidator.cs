using ERP.Application.Slaughters.DTOs;
using FluentValidation;

namespace ERP.Application.Slaughters.Validators
{
    public class CreateSlaughterValidator
    : AbstractValidator<CreateSlaughterRequest>
    {
        public CreateSlaughterValidator()
        {
            RuleFor(x => x.SlaughterDate)
                .NotEmpty()
                .WithMessage("Slaughter date is required.");

            RuleFor(x => x.DsvCost)
                .GreaterThanOrEqualTo(0)
                .WithMessage("DSV cost cannot be negative.")
                .PrecisionScale(18, 2, true)
                .WithMessage("DSV cost can have at most 2 decimals.");

            RuleFor(x => x.SalariesCost)
                .GreaterThanOrEqualTo(0)
                .WithMessage("Salaries cost cannot be negative.")
                .PrecisionScale(18, 2, true)
                .WithMessage("Salaries cost can have at most 2 decimals.");

            RuleFor(x => x.Shipments)
                .NotEmpty()
                .WithMessage("At least one shipment is required.");

            RuleForEach(x => x.Shipments)
                .SetValidator(new SlaughterShipmentValidator());

            RuleFor(x => x.Carcasses)
                .NotEmpty()
                .WithMessage("At least one carcass is required.");

            RuleForEach(x => x.Carcasses)
                .SetValidator(new CarcassValidator());
        }
    }
}
