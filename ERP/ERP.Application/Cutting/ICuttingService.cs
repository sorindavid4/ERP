using ERP.Application.Cutting.DTOs;

namespace ERP.Application.Cutting
{
    public interface ICuttingService
    {
        public Task<Guid> CreateAsync(CreateCuttingRequest request, CancellationToken cancellationToken = default);

        public Task<List<AvailableCarcassResponse>> GetAvailableCarcassesAsync(CancellationToken cancellationToken = default);
    }
}
