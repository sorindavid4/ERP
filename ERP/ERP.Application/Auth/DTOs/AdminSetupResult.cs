namespace ERP.Application.Auth.DTOs;

public enum AdminSetupStatus
{
    Created,
    Disabled,
    InvalidSecret,
    AlreadyCompleted,
    ValidationFailed
}

public record AdminSetupResult(
    AdminSetupStatus Status,
    string? Email = null,
    string? Message = null,
    IReadOnlyList<AdminSetupError>? Errors = null);
