using ERP.Application.Lots;
using ERP.Domain.ValueObjects.Lots.Enums;
using ERP.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class LotNumberService : ILotNumberService
{
    private readonly AppDbContext _dbContext;

    public LotNumberService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<string> GenerateAsync(LotType lotType)
    {
        var prefix = GetPrefix(lotType);
        var year = DateTime.UtcNow.Year;

        var numberPrefix = $"{prefix}-{year}-";

        var lastNumber = await _dbContext.Lots
            .Where(x => x.Number.StartsWith(numberPrefix))
            .Select(X => X.Number)
            .OrderByDescending(x => x)
            .FirstOrDefaultAsync();

        var nextNumber = 1;

        if(lastNumber != null)
        {
            var numberPart = lastNumber.Substring(numberPrefix.Length);

            if (int.TryParse(numberPart, out var currentNumber))
            {
                nextNumber = currentNumber + 1;
            }
        }

        return $"{numberPrefix}{nextNumber:D6}";
    }

    public async Task<IReadOnlyList<string>> GenerateManyAsync(
        LotType lotType,
        int count)
    {
        if (count <= 0)
        {
            return Array.Empty<string>();
        }

        var prefix = GetPrefix(lotType);
        var year = DateTime.UtcNow.Year;

        var numberPrefix = $"{prefix}-{year}-";

        var lastNumber = await _dbContext.Lots
            .Where(x => x.Number.StartsWith(numberPrefix))
            .Select(x => x.Number)
            .OrderByDescending(x => x)
            .FirstOrDefaultAsync();

        var nextNumber = 1;

        if (lastNumber != null)
        {
            var numberPart =
                lastNumber.Substring(numberPrefix.Length);

            if (int.TryParse(numberPart, out var currentNumber))
            {
                nextNumber = currentNumber + 1;
            }
        }

        var numbers = new List<string>(count);

        for (var i = 0; i < count; i++)
        {
            numbers.Add(
                $"{numberPrefix}{nextNumber:D6}");

            nextNumber++;
        }

        return numbers;
    }

    private static string GetPrefix(LotType lotType)
    {
        return lotType switch
        {
            LotType.Shipment => "SH",
            LotType.Slaughter => "TR",
            LotType.Carcass => "CA",
            LotType.Cutting => "TA",

            _ => throw new ArgumentOutOfRangeException(
                nameof(lotType),
                lotType,
                "Unsupported lot type.")
        };
    }
}