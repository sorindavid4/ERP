using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Persistence.Configuration
{
    public class ShipmentConfiguration : IEntityTypeConfiguration<ShipmentEntity>
    {
        public void Configure(EntityTypeBuilder<ShipmentEntity> builder)
        {
            builder.ToTable("Shipments");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .ValueGeneratedOnAdd();

            builder.Property(x => x.ArrivalDate)
                .IsRequired();

            builder.Property(x => x.DepartureDate);

            builder.Property(x => x.DriverName)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(x => x.VehicleRegistrationNumber)
                .HasMaxLength(50);

            builder.Property(x => x.DocumentNumber)
                .HasMaxLength(100);

            builder.HasOne(x => x.Supplier)
                .WithMany(x => x.Shipments)
                .HasForeignKey(x => x.SupplierId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Lot)
                .WithMany(x => x.Shipments)
                .HasForeignKey(x => x.LotId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => x.SupplierId);

            builder.HasIndex(x => x.LotId);
        }
    }
}
