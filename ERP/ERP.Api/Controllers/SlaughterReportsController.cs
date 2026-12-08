using ERP.Application.Reports.DTOs;
using ERP.Application.Reports.Slaughter;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.Api.Controllers;

[Authorize(Roles = "Administrator")]
[ApiController]
[Route("api/slaughter-reports")]
public class SlaughterReportsController : ControllerBase
{
    private readonly ISlaughterReportService _reportService;

    public SlaughterReportsController(
        ISlaughterReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<SlaughterReportDto>>>
        GetAll([FromQuery] SlaughterReportFilters filters)
    {
        var reports = await _reportService.GetAllAsync(filters);

        return Ok(reports);
    }

    [HttpGet("{slaughterId:guid}")]
    public async Task<ActionResult<SlaughterReportDto>> GetById(
        Guid slaughterId)
    {
        var report = await _reportService.GetByIdAsync(slaughterId);

        if (report is null)
            return NotFound();

        return Ok(report);
    }
}
