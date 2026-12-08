
using Microsoft.AspNetCore.Identity;

namespace ERP.Infrastructure.Persistence.Entities;

public class ApplicationUser : IdentityUser<Guid> 
{
    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
