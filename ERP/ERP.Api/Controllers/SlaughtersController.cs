using ERP.Application.Slaughters;
using ERP.Application.Slaughters.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Erp.Api.Controllers;

[Authorize(Roles = "Administrator")]
[ApiController]
[Route("api/[controller]")]
public class SlaughtersController : ControllerBase
{
    private readonly ISlaughterService _slaughterService;

    public SlaughtersController(
        ISlaughterService slaughterService)
    {
        _slaughterService = slaughterService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<SlaughterResponse>>> GetAll()
    {
        var slaughters = await _slaughterService.GetAllAsync();

        return Ok(slaughters);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<SlaughterResponse>> GetById(
        Guid id)
    {
        var slaughter = await _slaughterService.GetByIdAsync(id);

        if (slaughter == null)
        {
            return NotFound();
        }

        return Ok(slaughter);
    }

    [HttpPost]
    public async Task<ActionResult<SlaughterResponse>> Create(
        CreateSlaughterRequest request)
    {
        var slaughter = await _slaughterService.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = slaughter.Id },
            slaughter);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _slaughterService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }
}