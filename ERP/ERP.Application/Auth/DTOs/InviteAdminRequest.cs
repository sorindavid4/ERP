using System.ComponentModel.DataAnnotations;

namespace ERP.Application.Auth.DTOs;

public record InviteAdminRequest([Required, EmailAddress, StringLength(256)] string Email);
