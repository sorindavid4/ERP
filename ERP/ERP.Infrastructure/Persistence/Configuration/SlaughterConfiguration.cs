using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Infrastructure.Persistence.Configurations;

public class SlaughterConfiguration : IEntityTypeConfiguration<Slaughter>
{
    public void Configure(
        EntityTypeBuilder<Slaughter> builder)
    {
        builder.ToTable("Slaughters");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id)
            .ValueGeneratedOnAdd()
            .HasDefaultValueSql("NEWSEQUENTIALID()");

        builder.Property(x => x.SlaughterDate)
            .IsRequired();

        builder.Property(x => x.DsvCost)
            .HasPrecision(18, 2);

        builder.Property(x => x.SalariesCost)
            .HasPrecision(18, 2);

        builder.HasOne(x => x.Lot)
            .WithOne()
            .HasForeignKey<Slaughter>(x => x.LotId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.LotId)
            .IsUnique();
    }
}
