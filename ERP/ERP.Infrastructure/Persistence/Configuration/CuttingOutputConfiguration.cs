using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Infrastructure.Persistence.Configurations
{
    public class CuttingOutputConfiguration
        : IEntityTypeConfiguration<CuttingOutput>
    {
        public void Configure(EntityTypeBuilder<CuttingOutput> builder)
        {
            builder.ToTable("CuttingOutputs", table =>
            {
                table.HasCheckConstraint(
                    "CK_CuttingOutputs_Quantity_Positive",
                    "[Quantity] > 0");
            });

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .HasDefaultValueSql("NEWSEQUENTIALID()");

            builder.Property(x => x.Quantity)
                .HasPrecision(18, 3)
                .IsRequired();

            builder.Property(x => x.Weight)
                .HasPrecision(18, 3)
                .IsRequired();

            builder.Property(x => x.PriceAtTimeOfCut)
                .HasPrecision(18, 3)
                .IsRequired();

            builder.HasOne(x => x.Cutting)
                .WithMany(x => x.Outputs)
                .HasForeignKey(x => x.CuttingId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Product)
                .WithMany()
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => new { x.CuttingId, x.ProductId })
                .IsUnique();
        }
    }
}