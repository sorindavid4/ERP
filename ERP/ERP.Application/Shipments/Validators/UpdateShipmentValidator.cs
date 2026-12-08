using ERP.Application.Shipments.DTOs;
using FluentValidation;

namespace ERP.Application.Shipments.Validators;

public class UpdateShipmentValidator : AbstractValidator<UpdateShipmentRequest>
{
    public UpdateShipmentValidator()
    {
        RuleFor(x => x.SupplierId)
            .NotEmpty()
            .WithMessage("Supplier is required.");

        RuleFor(x => x.ArrivalDate)
            .NotEmpty()
            .WithMessage("Arrival date is required.");

        RuleFor(x => x.DepartureDate)
            .GreaterThanOrEqualTo(x => x.ArrivalDate)
            .When(x => x.DepartureDate.HasValue)
            .WithMessage("Departure date cannot be before arrival date.");

        RuleFor(x => x.DriverName)
            .NotEmpty()
            .WithMessage("Driver name is required.")
            .MaximumLength(200)
            .WithMessage("Driver name cannot exceed 200 characters.");

        RuleFor(x => x.VehicleRegistrationNumber)
            .MaximumLength(50)
            .WithMessage("Vehicle registration number cannot exceed 50 characters.");

        RuleFor(x => x.DocumentNumber)
            .MaximumLength(100)
            .WithMessage("Document number cannot exceed 100 characters.");

        RuleFor(x => x.AnimalsLiveWeight)
            .GreaterThan(0)
            .WithMessage("Animals live weight must be greater than 0.");
    }
}
