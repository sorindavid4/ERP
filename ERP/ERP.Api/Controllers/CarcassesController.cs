using ERP.Application.Carcasses;
using ERP.Application.Carcasses.DTOs;
using ERP.Api.Filters;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace ERP.Api.Controllers;

[ApiController]
[Authorize(Roles = "Administrator")]
[Route("api/carcasses")]
[ServiceFilter(typeof(CarcassExceptionFilter))]
public class CarcassesController(ICarcassService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] CarcassFilters filters, CancellationToken ct) =>
        Ok(await service.GetAllAsync(filters, ct));

    [HttpGet("available")]
    public async Task<IActionResult> GetAvailable(CancellationToken ct) => Ok(await service.GetAvailableAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateCarcassRequest request, CancellationToken ct) =>
        await service.UpdateAsync(id, request, ct) ? NoContent() : NotFound();

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        await service.DeleteAsync(id, ct) ? NoContent() : NotFound();
}
