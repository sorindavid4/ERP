using ERP.Application.Shipments.DTOs;
using ERP.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Erp.Api.Controllers;

[Authorize(Roles = "Administrator")]
[ApiController]
[Route("api/[controller]")]
public class ShipmentsController : ControllerBase
{
    private readonly IShipmentService _shipmentService;

    public ShipmentsController(IShipmentService shipmentService)
    {
        _shipmentService = shipmentService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ShipmentResponse>>> GetAll()
    {
        var shipments = await _shipmentService.GetAllAsync();

        return Ok(shipments);
    }

    [HttpPost("receive")]
    public async Task<ActionResult<ShipmentResponse>> Receive(
        ReceiveShipmentRequest request)
    {
        var shipment = await _shipmentService
            .ReceiveShipmentAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = shipment.Id },
            shipment);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ShipmentResponse>> GetById(
        Guid id)
    {
        var shipment = await _shipmentService
            .GetByIdAsync(id);

        if (shipment == null)
            return NotFound();

        return Ok(shipment);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdateShipmentRequest request)
    {
        var updated = await _shipmentService
            .UpdateAsync(id, request);

        if (!updated)
            return NotFound();

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id)
    {
        var deleted = await _shipmentService
            .DeleteAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}