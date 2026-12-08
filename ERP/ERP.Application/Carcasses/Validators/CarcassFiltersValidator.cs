using ERP.Application.Carcasses.DTOs;
using FluentValidation;

namespace ERP.Application.Carcasses.Validators;

public class CarcassFiltersValidator : AbstractValidator<CarcassFilters>
{
    public CarcassFiltersValidator()
    {
        RuleFor(x => x.Page).InclusiveBetween(1, int.MaxValue / 100);
        RuleFor(x => x.PageSize).InclusiveBetween(1, 100);
        RuleFor(x => x.CarcassStatus!.Value).IsInEnum().When(x => x.CarcassStatus.HasValue);
        RuleFor(x => x.SlaughterDateTo).GreaterThanOrEqualTo(x => x.SlaughterDateFrom)
            .When(x => x.SlaughterDateFrom.HasValue && x.SlaughterDateTo.HasValue);
    }
}
