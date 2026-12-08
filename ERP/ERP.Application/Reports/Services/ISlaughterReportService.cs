using ERP.Application.Reports.DTOs;

namespace ERP.Application.Reports.Slaughter;

public interface ISlaughterReportService
{
    Task<IReadOnlyList<SlaughterReportDto>> GetAllAsync(SlaughterReportFilters filters);

    Task<SlaughterReportDto?> GetByIdAsync(Guid slaughterId);
}
