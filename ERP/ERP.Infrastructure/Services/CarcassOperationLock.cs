using ERP.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
namespace ERP.Infrastructure.Services;
internal static class CarcassOperationLock
{
    // Acquire before reading; SQL Server releases this lock on commit/rollback.
    public static Task AcquireAsync(AppDbContext db, CancellationToken ct) =>
        db.Database.ExecuteSqlRawAsync(@"DECLARE @result int;
EXEC @result = sys.sp_getapplock @Resource = 'ERP.CarcassOperations',
    @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
IF @result < 0 THROW 51001, 'Carcass operation lock unavailable.', 1;", ct);
}
