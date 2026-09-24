using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Persistence.Configuration
{
    public class LotConfiguration : IEntityTypeConfiguration<LotEntity>
    {
        public void Configure(EntityTypeBuilder<LotEntity> builder)
        {
            builder.ToTable("Lots");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .ValueGeneratedOnAdd();

            builder.Property(x => x.Number)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.Property(x => x.Type)
                .IsRequired()
                .HasConversion<int>();

            builder.HasIndex(x => x.Number)
                .IsUnique();

            builder.HasMany(x => x.Shipments)
                .WithOne(x => x.Lot)
                .HasForeignKey(x => x.LotId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(x => x.ParentLots)
                .WithMany(x => x.ChildLots)
                .UsingEntity<Dictionary<string, object>>(
                    "LotParents",
                    right => right
                        .HasOne<LotEntity>()
                        .WithMany()
                        .HasForeignKey("ParentLotId")
                        .OnDelete(DeleteBehavior.Restrict),
                    left => left
                        .HasOne<LotEntity>()
                        .WithMany()
                        .HasForeignKey("ChildLotId")
                        .OnDelete(DeleteBehavior.Restrict),
                    join =>
                    {
                        join.HasKey("ParentLotId", "ChildLotId");

                        join.HasIndex("ChildLotId");
                    });
        }
    }
}
