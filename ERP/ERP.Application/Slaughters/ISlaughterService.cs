using ERP.Application.Slaughters.DTOs;

namespace ERP.Application.Slaughters
{
    public interface ISlaughterService
    {
        Task<SlaughterResponse> CreateAsync(
            CreateSlaughterRequest request);

        Task<SlaughterResponse?> GetByIdAsync(Guid id);

        Task<IReadOnlyList<SlaughterResponse>> GetAllAsync();

        Task<bool> DeleteAsync(Guid id);
    }
}
