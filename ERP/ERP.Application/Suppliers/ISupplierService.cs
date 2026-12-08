using ERP.Application.Suppliers.DTOs;

namespace ERP.Application.Suppliers
{
    public interface ISupplierService
    {
        Task<SupplierResponse?> GetByIdAsync(Guid id);

        Task<IReadOnlyList<SupplierResponse>> GetAllAsync();

        Task<SupplierResponse> CreateAsync(CreateSupplierRequest request);

        Task<bool> UpdateAsync(Guid id, UpdateSupplierRequest request);

        Task<bool> DeleteAsync(Guid id);

        Task<IEnumerable<SuppliersDropdownDTO>> GetSupplierDropdown();
    }
}
