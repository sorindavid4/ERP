namespace ERP.Application.Auth.DTOs;

public enum AdminInvitationStatus
{
    Succeeded,
    Forbidden,
    EmailUnavailable,
    AccountAlreadyExists,
    InvalidInvitation,
    ValidationFailed
}

public record AdminInvitationResult(
    AdminInvitationStatus Status,
    string? Message = null,
    IReadOnlyList<string>? Errors = null);
