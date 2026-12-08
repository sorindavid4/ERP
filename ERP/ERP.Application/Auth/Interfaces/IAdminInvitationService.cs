using ERP.Application.Auth.DTOs;

namespace ERP.Application.Auth.Interfaces;

public interface IAdminInvitationService
{
    Task<AdminInvitationResult> InviteAsync(Guid? requesterId, InviteAdminRequest request);
    Task<AdminInvitationResult> AcceptAsync(AcceptAdminInvitationRequest request);
}
