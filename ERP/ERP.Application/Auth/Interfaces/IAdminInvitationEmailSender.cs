namespace ERP.Application.Auth.Interfaces;

public interface IAdminInvitationEmailSender
{
    bool IsConfigured { get; }
    Task<bool> TrySendAsync(string email, string token);
}
