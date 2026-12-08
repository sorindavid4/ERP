using ERP.Application.Cutting.DTOs;
using FluentValidation;

public class CreateCuttingRequestValidator
    : AbstractValidator<CreateCuttingRequest>
{
    public CreateCuttingRequestValidator()
    {
        RuleFor(x => x.CuttingDate)
            .NotEmpty();

        RuleFor(x => x.Notes)
            .MaximumLength(2000);

        RuleFor(x => x.Carcasses)
            .NotEmpty()
            .Must(items =>
                items.Select(x => x.CarcassId).Distinct().Count()
                == items.Count)
            .WithMessage("Aceeași carcasă nu poate fi selectată de două ori.");

        RuleForEach(x => x.Carcasses)
            .ChildRules(item =>
            {
                item.RuleFor(x => x.CarcassId)
                    .NotEmpty();

                item.RuleFor(x => x.Weight)
                    .GreaterThan(0)
                    .PrecisionScale(18, 3, false);
            });

        RuleFor(x => x.Outputs)
            .NotEmpty()
            .Must(items =>
                items.Select(x => x.ProductId).Distinct().Count()
                == items.Count)
            .WithMessage("Același produs nu poate fi introdus de două ori.");

        RuleForEach(x => x.Outputs)
            .ChildRules(item =>
            {
                item.RuleFor(x => x.ProductId)
                    .NotEmpty();

                item.RuleFor(x => x.Quantity)
                    .GreaterThan(0)
                    .PrecisionScale(18, 3, false);

                item.RuleFor(x => x.Weight)
                    .GreaterThan(0)
                    .PrecisionScale(18, 3, false)
                    .When(x => x.Weight.HasValue);
            });
    }
}