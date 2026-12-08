using ERP.Application.Slaughters.DTOs;
using FluentValidation;

namespace ERP.Application.Slaughters.Validators
{
    public class SlaughterShipmentValidator
    : AbstractValidator<SlaughterShipmentRequest>
    {
        public SlaughterShipmentValidator()
        {
            RuleFor(x => x.ShipmentId)
                .NotEmpty()
                .WithMessage("Shipment is required.");

            RuleFor(x => x.AnimalsCount)
                .GreaterThan(0)
                .WithMessage("Animals count must be greater than 0.");

            RuleFor(x => x.LiveWeight)
                .GreaterThan(0)
                .WithMessage("Live weight must be greater than 0.");
        }
    }
}
