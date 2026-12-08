using ERP.Application.Cutting;
using ERP.Application.Cutting.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.Api.Controllers
{
    [Authorize(Roles = "Administrator")]
    [ApiController]
    [Route("api/cuttings")]
    [ServiceFilter(typeof(ERP.Api.Filters.CarcassExceptionFilter))]
    public class CuttingsController : ControllerBase
    {
        private readonly ICuttingService _cuttingService;

        public CuttingsController(ICuttingService cuttingService)
        {
            _cuttingService = cuttingService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateAsync(
            [FromBody] CreateCuttingRequest request,
            CancellationToken cancellationToken)
        {
            var cuttingId = await _cuttingService.CreateAsync(
                request,
                cancellationToken);

            return StatusCode(
                StatusCodes.Status201Created,
                new { Id = cuttingId });
        }

        [HttpGet("available-carcasses")]
        public async Task<ActionResult<List<AvailableCarcassResponse>>> GetAvailableCarcassesAsync(CancellationToken cancellationToken)
        {
            var carcasses = await _cuttingService.GetAvailableCarcassesAsync(
                cancellationToken);

            return Ok(carcasses);
        }
    }
}
