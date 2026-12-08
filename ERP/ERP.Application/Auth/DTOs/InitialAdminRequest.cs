using System.ComponentModel.DataAnnotations;

namespace ERP.Application.Auth.DTOs;

public record InitialAdminRequest(
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, StringLength(128, MinimumLength = 12)] string Password);
