using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ERP.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261026130000_SuperAdmin")]
public class SuperAdminMigration : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            IF NOT EXISTS (SELECT 1 FROM AspNetRoles WHERE NormalizedName = N'SUPERADMIN')
                INSERT INTO AspNetRoles (Id, Name, NormalizedName, ConcurrencyStamp)
                VALUES (NEWID(), N'SuperAdmin', N'SUPERADMIN', CONVERT(nvarchar(36), NEWID()));
            -- A single existing administrator is unambiguous. Never guess with multiple admins.
            IF (SELECT COUNT(*) FROM AspNetUserRoles ur JOIN AspNetRoles r ON r.Id = ur.RoleId
                WHERE r.NormalizedName = N'ADMINISTRATOR') = 1
                INSERT INTO AspNetUserRoles (UserId, RoleId)
                SELECT ur.UserId, sr.Id FROM AspNetUserRoles ur
                JOIN AspNetRoles r ON r.Id = ur.RoleId AND r.NormalizedName = N'ADMINISTRATOR'
                CROSS JOIN AspNetRoles sr
                WHERE sr.NormalizedName = N'SUPERADMIN'
                AND NOT EXISTS (SELECT 1 FROM AspNetUserRoles existing WHERE existing.UserId = ur.UserId AND existing.RoleId = sr.Id);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DELETE FROM AspNetUserRoles WHERE RoleId IN (SELECT Id FROM AspNetRoles WHERE NormalizedName = N'SUPERADMIN');
            DELETE FROM AspNetRoles WHERE NormalizedName = N'SUPERADMIN';
            """);
    }
}
