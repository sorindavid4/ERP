using ERP.Domain.ValueObjects.Slaughter;

namespace ERP.Application.Carcasses.DTOs;

public record CarcassPage(IReadOnlyList<CarcassDto> Items, int TotalCount, int Page, int PageSize);
