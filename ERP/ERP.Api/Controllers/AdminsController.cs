using System.Security.Claims;
using ERP.Application.Auth.DTOs;
using ERP.Application.Auth.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ERP.Api.Controllers;

[ApiController]
[Route("api/admins")]
[Authorize(Roles = "SuperAdmin")]
public class AdminsController(
    IAdminService admins,
    IAdminInvitationService invitations) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List()
    {
        if (!await admins.IsActiveSuperAdminAsync(CurrentUserId)) return Forbid();
        return Ok(await admins.GetAllAsync());
    }

    [HttpPost("invitations")]
    [EnableRateLimiting("AdminSetup")]
    public async Task<IActionResult> Invite(InviteAdminRequest request) =>
        ToActionResult(await invitations.InviteAsync(CurrentUserId, request));

    [HttpPost("invitations/accept")]
    [AllowAnonymous]
    [EnableRateLimiting("AdminSetup")]
    public async Task<IActionResult> Accept(AcceptAdminInvitationRequest request) =>
        ToActionResult(await invitations.AcceptAsync(request));

    private Guid? CurrentUserId =>
        Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId) ? userId : null;

    private IActionResult ToActionResult(AdminInvitationResult result) => result.Status switch
    {
        AdminInvitationStatus.Succeeded => Ok(new { message = result.Message }),
        AdminInvitationStatus.Forbidden => Forbid(),
        AdminInvitationStatus.EmailUnavailable => StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = result.Message }),
        AdminInvitationStatus.AccountAlreadyExists => Conflict(new { message = result.Message }),
        AdminInvitationStatus.InvalidInvitation => BadRequest(new { message = result.Message }),
        AdminInvitationStatus.ValidationFailed => BadRequest(new { errors = result.Errors }),
        _ => throw new InvalidOperationException("Unexpected administrator invitation result.")
    };
}
