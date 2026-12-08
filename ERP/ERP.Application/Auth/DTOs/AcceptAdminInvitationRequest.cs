using System.ComponentModel.DataAnnotations;

namespace ERP.Application.Auth.DTOs;

public record AcceptAdminInvitationRequest(
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, StringLength(4096)] string Token,
    [Required, StringLength(128, MinimumLength = 12)] string Password);
