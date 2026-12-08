using ERP.Application.Calculations;
using ERP.Application.Reports.DTOs;
using ERP.Application.Reports.Slaughter;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Reports;

public class SlaughterReportService : ISlaughterReportService
{
    private readonly AppDbContext _context;

    public SlaughterReportService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<SlaughterReportDto>> GetAllAsync(SlaughterReportFilters filters)
    {
        var slaughters = await _context.Slaughters
            .AsNoTracking()
            .AsSplitQuery()
            .Include(s => s.SlaughterShipments)
                .ThenInclude(ss => ss.Shipment)
                    .ThenInclude(sh => sh.Animals)
            .Include(s => s.SlaughterShipments)
                .ThenInclude(ss => ss.Shipment)
                    .ThenInclude(sh => sh.Supplier)
            .Include(s => s.Carcasses)
            .OrderByDescending(s => s.SlaughterDate)
            .Where(x => filters.SupplierId != Guid.Empty ? x.SlaughterShipments.All(y => y.Shipment.SupplierId == filters.SupplierId) : true)
            .Where(x => x.SlaughterDate <= filters.DateTo && x.SlaughterDate >= filters.DateFrom)
            .ToListAsync();

        return slaughters
            .Select(BuildReport)
            .ToList();
    }

    public async Task<SlaughterReportDto?> GetByIdAsync(
        Guid slaughterId)
    {
        var slaughter = await _context.Slaughters
            .AsNoTracking()
            .AsSplitQuery()
            .Include(s => s.SlaughterShipments)
                .ThenInclude(ss => ss.Shipment)
                    .ThenInclude(sh => sh.Animals)
            .Include(s => s.SlaughterShipments)
                .ThenInclude(ss => ss.Shipment)
                    .ThenInclude(sh => sh.Supplier)
            .Include(s => s.Carcasses)
            .FirstOrDefaultAsync(s => s.Id == slaughterId);

        return slaughter is null
            ? null
            : BuildReport(slaughter);
    }

    private static SlaughterReportDto BuildReport(
        Slaughter slaughter)
    {
        var shipments = slaughter.SlaughterShipments
            .Select(ss => new SlaughterShipmentReportDto
            {
                ShipmentId = ss.ShipmentId,
                SupplierName = ss.Shipment.Supplier.Name,
                AnimalsCount = ss.AnimalsCount,
                LiveWeight = ss.LiveWeight,
                BuyingPrice = ss.Shipment.BuyingPrice,
                Cost = ss.AnimalsCount * ss.Shipment.Cost / ss.Shipment.Animals.Count(),
                OtherCosts = ss.AnimalsCount * ss.Shipment.OtherCosts / ss.Shipment.Animals.Count(),
                AcquisitionCost =
                    SlaughterYieldCalculator.CalculateRawMaterialCost(
                        ss.LiveWeight,
                        ss.Shipment.BuyingPrice)
            })
            .ToList();

        var carcasses = slaughter.Carcasses;

        var liveWeight = shipments.Sum(s => s.LiveWeight);
        var acquisitionCost = shipments.Sum(s => s.AcquisitionCost + s.Cost + s.OtherCosts);
        var totalCost = acquisitionCost + slaughter.DsvCost + slaughter.SalariesCost;

        var carcassWeight = carcasses.Sum(c => c.Weight);
        var headWeight = carcasses.Sum(c => c.HeadWeight);
        var legsWeight = carcasses.Sum(c => c.LegsWeight);
        var jowlWeight = carcasses.Sum(c => c.JowlWeight);
        var organsWeight = carcasses.Sum(c => c.OrgansWeight);
        var carcassPrice = carcasses.Sum(c => c.Weight * c.Price);

        var totalRecoveredWeight =
            carcassWeight
            + headWeight
            + legsWeight
            + jowlWeight
            + organsWeight;

        var unaccountedWeight =
            liveWeight - totalRecoveredWeight;

        var averageCostPerLiveKg = liveWeight <= 0
            ? 0
            : Math.Round(totalCost / liveWeight, 2);

        return new SlaughterReportDto
        {
            SlaughterId = slaughter.Id,
            SlaughterDate = slaughter.SlaughterDate,

            AnimalsCount = shipments.Sum(s => s.AnimalsCount),
            CarcassesCount = carcasses.Count,

            LiveWeight = liveWeight,
            CarcassWeight = carcassWeight,
            CarcassPrice = carcassPrice,
            HeadWeight = headWeight,
            LegsWeight = legsWeight,
            JowlWeight = jowlWeight,
            OrgansWeight = organsWeight,

            TotalRecoveredWeight = totalRecoveredWeight,
            UnaccountedWeight = unaccountedWeight,

            CarcassYieldPercentage =
                SlaughterYieldCalculator.CalculateCarcassYield(
                    liveWeight,
                    carcassWeight),

            TotalRecoveryPercentage =
                SlaughterYieldCalculator.CalculateTotalYield(
                    liveWeight,
                    carcassWeight,
                    headWeight,
                    legsWeight,
                    jowlWeight,
                    organsWeight),

            AcquisitionCost = acquisitionCost,
            DsvCost = slaughter.DsvCost,
            SalariesCost = slaughter.SalariesCost,
            TotalCost = totalCost,

            AverageCostPerLiveKg = averageCostPerLiveKg,

            AverageCostPerCarcassKg =
                SlaughterYieldCalculator
                    .CalculateRawMaterialCostPerKgCarcass(
                        totalCost,
                        carcassWeight),

            Shipments = shipments
        };
    }
}
