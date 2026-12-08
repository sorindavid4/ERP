using ERP.Domain.ValueObjects.Lots.Enums;

namespace ERP.Application.Lots
{
    public interface ILotNumberService
    {
        Task<string> GenerateAsync(LotType lotType);

        Task<IReadOnlyList<string>> GenerateManyAsync(
        LotType lotType,
        int count);
    }
}
