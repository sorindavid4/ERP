using ERP.Application.Suppliers.DTOs;
using FluentValidation;

namespace ERP.Application.Suppliers.Validators
{
    public class CreateSupplierValidator : AbstractValidator<CreateSupplierRequest>
    {
        public CreateSupplierValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage("Supplier name is required.")
                .MaximumLength(200)
                .WithMessage("Supplier name cannot exceed 200 characters.");

            RuleFor(x => x.TaxIdentificationNumber)
                .MaximumLength(50)
                .WithMessage("Tax identification number cannot exceed 50 characters.");

            RuleFor(x => x.RegistrationNumber)
                .MaximumLength(50)
                .WithMessage("Registration number cannot exceed 50 characters.");

            RuleFor(x => x.Address)
                .MaximumLength(500)
                .WithMessage("Address cannot exceed 500 characters.");

            RuleFor(x => x.PhoneNumber)
                .MaximumLength(50)
                .WithMessage("Phone number cannot exceed 50 characters.");
        }
    }
}
