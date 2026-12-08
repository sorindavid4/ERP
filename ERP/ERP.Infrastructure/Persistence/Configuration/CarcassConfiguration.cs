using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Infrastructure.Persistence.Configuration
{
    public class CarcassConfiguration : IEntityTypeConfiguration<Carcass>
    {
        public void Configure(EntityTypeBuilder<Carcass> builder)
        {
            builder.ToTable("Carcasses");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .ValueGeneratedOnAdd()
                .HasDefaultValueSql("NEWSEQUENTIALID()");

            builder.Property(x => x.Weight)
                .IsRequired()
                .HasPrecision(18, 2);

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.Slaughter)
                .WithMany(x => x.Carcasses)
                .HasForeignKey(x => x.SlaughterId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Lot)
                .WithMany()
                .HasForeignKey(x => x.LotId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => x.SlaughterId);
            builder.HasIndex(x => x.LotId);
        }
    }
}
