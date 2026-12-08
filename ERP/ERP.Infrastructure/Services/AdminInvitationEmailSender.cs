using System.Net;
using System.Net.Mail;
using ERP.Application.Auth.Interfaces;
using Microsoft.Extensions.Configuration;

namespace ERP.Infrastructure.Services;

public class AdminInvitationEmailSender(IConfiguration configuration) : IAdminInvitationEmailSender
{
    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(configuration["Email:SmtpHost"]) &&
        MailAddress.TryCreate(configuration["Email:From"], out _) &&
        Uri.TryCreate(configuration["AdminInvitations:FrontendUrl"], UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);

    public async Task<bool> TrySendAsync(string email, string token)
    {
        try
        {
            await SendAsync(email, token);
            return true;
        }
        catch (Exception exception) when (exception is SmtpException or InvalidOperationException or ArgumentException)
        {
            return false;
        }
    }

    private async Task SendAsync(string email, string token)
    {
        var url = configuration["AdminInvitations:FrontendUrl"]!.TrimEnd('/') +
            "/accept-invitation?email=" + Uri.EscapeDataString(email) +
            "&token=" + Uri.EscapeDataString(token);
        using var message = new MailMessage(configuration["Email:From"]!, email)
        {
            Subject = "Invitație administrator ERP",
            Body = $"Ai fost invitat să devii administrator ERP. Setează parola folosind linkul de mai jos, valabil 24 de ore:\n\n{url}\n\nDacă nu așteptai această invitație, ignoră mesajul."
        };
        using var client = new SmtpClient(configuration["Email:SmtpHost"]!,
            int.TryParse(configuration["Email:SmtpPort"], out var port) ? port : 587)
        {
            EnableSsl = true,
            UseDefaultCredentials = false
        };
        if (!string.IsNullOrWhiteSpace(configuration["Email:Username"]))
            client.Credentials = new NetworkCredential(configuration["Email:Username"], configuration["Email:Password"]);
        await client.SendMailAsync(message);
    }
}
