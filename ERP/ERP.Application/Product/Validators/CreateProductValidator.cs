using ERP.Application.Product.DTOs;
using FluentValidation;

namespace ERP.Application.Products.Validators;

public class CreateProductValidator
    : AbstractValidator<CreateProductRequest>
{

    public CreateProductValidator()
    {
        RuleFor(x => x.Code)
            .NotEmpty()
            .MaximumLength(50);

        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(x => x.Description)
            .MaximumLength(1000);

        RuleFor(x => x.UnitOfMeasure)
            .NotEmpty()
            .WithMessage("Unitatea de măsură trebuie să fie kg, buc, g sau l.");
    }
}