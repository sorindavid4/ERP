using ERP.Application.Suppliers.DTOs;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Suppliers
{
    public class SupplierService : ISupplierService
    {
        private readonly AppDbContext _dbContext;

        public SupplierService(AppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IReadOnlyList<SupplierResponse>> GetAllAsync()
        {
            return await _dbContext.Suppliers
                .AsNoTracking()
                .Select(x => new SupplierResponse
                {
                    Id = x.Id,
                    Name = x.Name,
                    TaxIdentificationNumber = x.TaxIdentificationNumber,
                    RegistrationNumber = x.RegistrationNumber,
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber
                })
                .ToListAsync();
        }

        public async Task<SupplierResponse?> GetByIdAsync(Guid id)
        {
            return await _dbContext.Suppliers
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new SupplierResponse
                {
                    Id = x.Id,
                    Name = x.Name,
                    TaxIdentificationNumber = x.TaxIdentificationNumber,
                    RegistrationNumber = x.RegistrationNumber,
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber
                })
                .FirstOrDefaultAsync();
        }

        public async Task<SupplierResponse> CreateAsync(
            CreateSupplierRequest request)
        {
            var entity = new Supplier
            {
                Name = request.Name,
                TaxIdentificationNumber = request.TaxIdentificationNumber,
                RegistrationNumber = request.RegistrationNumber,
                Address = request.Address,
                PhoneNumber = request.PhoneNumber
            };

            _dbContext.Suppliers.Add(entity);

            await _dbContext.SaveChangesAsync();

            return new SupplierResponse
            {
                Id = entity.Id,
                Name = entity.Name,
                TaxIdentificationNumber = entity.TaxIdentificationNumber,
                RegistrationNumber = entity.RegistrationNumber,
                Address = entity.Address,
                PhoneNumber = entity.PhoneNumber
            };
        }

        public async Task<bool> UpdateAsync(
            Guid id,
            UpdateSupplierRequest request)
        {
            var entity = await _dbContext.Suppliers
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return false;

            entity.Name = request.Name;
            entity.TaxIdentificationNumber = request.TaxIdentificationNumber;
            entity.RegistrationNumber = request.RegistrationNumber;
            entity.Address = request.Address;
            entity.PhoneNumber = request.PhoneNumber;

            await _dbContext.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var entity = await _dbContext.Suppliers
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return false;

            var hasShipments = await _dbContext.Shipments
                .AnyAsync(x => x.SupplierId == id);

            if (hasShipments)
            {
                throw new FluentValidation.ValidationException(
                    "Furnizorul nu poate fi șters deoarece are transporturi recepționate.");
            }

            _dbContext.Suppliers.Remove(entity);

            await _dbContext.SaveChangesAsync();

            return true;
        }

        public async Task<IEnumerable<SuppliersDropdownDTO>> GetSupplierDropdown()
        {
            return _dbContext.Suppliers.Select(x => new SuppliersDropdownDTO
            {
                Id = x.Id,
                Name = x.Name,
            }).AsEnumerable();
        }
    }
}
