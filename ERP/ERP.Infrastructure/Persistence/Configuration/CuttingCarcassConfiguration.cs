using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Infrastructure.Persistence.Configurations
{
    public class CuttingCarcassConfiguration
        : IEntityTypeConfiguration<CuttingCarcass>
    {
        public void Configure(EntityTypeBuilder<CuttingCarcass> builder)
        {
            builder.ToTable("CuttingCarcasses", table =>
            {
                table.HasCheckConstraint(
                    "CK_CuttingCarcasses_Weight_Positive",
                    "[Weight] > 0");
            });

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .HasDefaultValueSql("NEWSEQUENTIALID()");

            builder.Property(x => x.Weight)
                .HasPrecision(18, 3)
                .IsRequired();

            builder.HasOne(x => x.Cutting)
                .WithMany(x => x.CuttingCarcasses)
                .HasForeignKey(x => x.CuttingId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Carcass)
                .WithMany(x => x.CuttingCarcasses)
                .HasForeignKey(x => x.CarcassId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => new { x.CuttingId, x.CarcassId })
                .IsUnique();
        }
    }
}