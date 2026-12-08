using ERP.Domain.Entities;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Persistence
{
    public class AppDbContext : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Supplier> Suppliers => Set<Supplier>();
        public DbSet<AdminSetup> AdminSetups => Set<AdminSetup>();

        public DbSet<Shipment> Shipments => Set<Shipment>();

        public DbSet<Lot> Lots => Set<Lot>();

        public DbSet<Animal> Animals => Set<Animal>();
        public DbSet<Slaughter> Slaughters => Set<Slaughter>();
        public DbSet<Carcass> Carcasses => Set<Carcass>();
        public DbSet<SlaughterShipment> SlaughterShipments => Set<SlaughterShipment>();

        public DbSet<Product> Products => Set<Product>();

        public DbSet<Cutting> Cuttings => Set<Cutting>();

        public DbSet<CuttingCarcass> CuttingCarcasses => Set<CuttingCarcass>();

        public DbSet<CuttingOutput> CuttingOutputs => Set<CuttingOutput>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.ApplyConfigurationsFromAssembly(
                typeof(AppDbContext).Assembly);
        }
    }
}
