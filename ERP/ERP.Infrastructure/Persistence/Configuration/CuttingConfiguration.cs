using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Infrastructure.Persistence.Configurations
{
    public class CuttingConfiguration : IEntityTypeConfiguration<Cutting>
    {
        public void Configure(EntityTypeBuilder<Cutting> builder)
        {
            builder.ToTable("Cuttings");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .HasDefaultValueSql("NEWSEQUENTIALID()");

            builder.Property(x => x.CuttingDate)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.Property(x => x.Notes)
                .HasMaxLength(2000);

            builder.HasOne(x => x.Lot)
                .WithOne()
                .HasForeignKey<Cutting>(x => x.LotId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => x.LotId)
                .IsUnique();

            builder.HasIndex(x => x.CuttingDate);
        }
    }
}