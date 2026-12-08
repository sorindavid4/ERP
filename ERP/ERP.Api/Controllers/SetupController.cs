using ERP.Application.Auth.DTOs;
using ERP.Application.Auth.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ERP.Api.Controllers;

[ApiController]
[Route("api/setup")]
public class SetupController(IAdminSetupService setupService) : ControllerBase
{
    [HttpPost("admin")]
    [AllowAnonymous]
    [EnableRateLimiting("AdminSetup")]
    public async Task<IActionResult> CreateAdmin(InitialAdminRequest request)
    {
        var result = await setupService.CreateAdminAsync(
            request.Email, request.Password, Request.Headers["X-Admin-Setup-Secret"].ToString());

        return result.Status switch
        {
            AdminSetupStatus.Created => StatusCode(StatusCodes.Status201Created, new { email = result.Email }),
            AdminSetupStatus.Disabled => NotFound(),
            AdminSetupStatus.InvalidSecret => Unauthorized(),
            AdminSetupStatus.AlreadyCompleted => Conflict(new { message = result.Message }),
            AdminSetupStatus.ValidationFailed => BadRequest(new { errors = result.Errors }),
            _ => throw new InvalidOperationException("Unexpected administrator setup result.")
        };
    }
}

