using System.Data;
using ERP.Application.Carcasses;
using ERP.Application.Carcasses.DTOs;
using ERP.Domain.ValueObjects.Slaughter;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class CarcassService(AppDbContext db, IValidator<UpdateCarcassRequest> validator,
    IValidator<CarcassFilters> filtersValidator) : ICarcassService
{
    private IQueryable<Carcass> Query => db.Carcasses.AsNoTracking();

    public async Task<CarcassPage> GetAllAsync(CarcassFilters f, CancellationToken ct = default)
    {
        await filtersValidator.ValidateAndThrowAsync(f, ct);
        var q = Query;
        if (f.SlaughterId.HasValue) q = q.Where(c => c.SlaughterId == f.SlaughterId);
        if (!string.IsNullOrWhiteSpace(f.SlaughterLotNumber)) q = q.Where(c => c.Slaughter.Lot.Number.Contains(f.SlaughterLotNumber));
        if (f.SlaughterDateFrom.HasValue) q = q.Where(c => c.Slaughter.SlaughterDate >= f.SlaughterDateFrom);
        if (f.SlaughterDateTo.HasValue) q = q.Where(c => c.Slaughter.SlaughterDate <= f.SlaughterDateTo);
        if (f.CarcassStatus.HasValue) q = q.Where(c => c.Status == f.CarcassStatus);
        if (f.OnlyAvailableWeight) q = q.Where(c => c.Weight > (c.CuttingCarcasses.Sum(x => (decimal?)x.Weight) ?? 0m));
        // Both filters must match the same source shipment when supplied together.
        if (f.ShipmentId.HasValue || f.SupplierId.HasValue)
            q = q.Where(c => c.Slaughter.SlaughterShipments.Any(s =>
                (!f.ShipmentId.HasValue || s.ShipmentId == f.ShipmentId) &&
                (!f.SupplierId.HasValue || s.Shipment.SupplierId == f.SupplierId)));
        var total = await q.CountAsync(ct);
        var items = await Project(q.OrderByDescending(c => c.Slaughter.SlaughterDate)
            .ThenBy(c => c.SlaughterId).ThenBy(c => c.Id)
            .Skip((f.Page - 1) * f.PageSize).Take(f.PageSize)).ToListAsync(ct);
        return new(items, total, f.Page, f.PageSize);
    }

    public Task<CarcassDetailsDto?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        Query.Where(c => c.Id == id).Select(c => new CarcassDetailsDto
        {
            Id = c.Id, SlaughterId = c.SlaughterId, SlaughterLotNumber = c.Slaughter.Lot.Number,
            SlaughterDate = c.Slaughter.SlaughterDate, LotId = c.LotId, LotNumber = c.Lot.Number,
            CreatedAt = c.CreatedAt, Price = c.Price, Status = c.Status,
            Weight = c.Weight, HeadWeight = c.HeadWeight, LegsWeight = c.LegsWeight,
            JowlWeight = c.JowlWeight, OrgansWeight = c.OrgansWeight,
            ConsumedWeight = c.CuttingCarcasses.Sum(x => (decimal?)x.Weight) ?? 0m,
            SlaughterOrigins = c.Slaughter.SlaughterShipments.OrderBy(s => s.ShipmentId)
                .Select(s => new CarcassOriginDto(s.ShipmentId, s.Shipment.Lot.Number, s.Shipment.SupplierId)).ToList(),
            Consumptions = c.CuttingCarcasses.OrderBy(x => x.Cutting.CuttingDate).ThenBy(x => x.CuttingId)
                .Select(x => new CarcassConsumptionDto(x.CuttingId, x.Cutting.Lot.Number, x.Cutting.CuttingDate, x.Weight)).ToList()
        }).FirstOrDefaultAsync(ct);

    public Task<List<AvailableCarcassResponse>> GetAvailableAsync(CancellationToken ct = default) =>
        Project(Query.Where(c => c.Status == CarcassStatus.Available || c.Status == CarcassStatus.PartiallyCut))
            .Where(c => c.Weight > c.ConsumedWeight)
            .OrderBy(c => c.SlaughterDate).ThenBy(c => c.SlaughterId).ThenBy(c => c.Id)
            .Select(c => new AvailableCarcassResponse
            {
                CarcassId = c.Id, SlaughterId = c.SlaughterId, SlaughterLotNumber = c.SlaughterLotNumber,
                SlaughterDate = c.SlaughterDate, InitialWeight = c.Weight, ConsumedWeight = c.ConsumedWeight,
                AvailableWeight = c.Weight - c.ConsumedWeight
            }).ToListAsync(ct);

    public async Task<bool> UpdateAsync(Guid id, UpdateCarcassRequest r, CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(r, ct);
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        await CarcassOperationLock.AcquireAsync(db, ct);
        var c = await db.Carcasses.SingleOrDefaultAsync(x => x.Id == id, ct);
        if (c is null) return false;
        await EnsureEditableAsync(c, ct);
        c.Price = r.Price;
        c.Weight = r.Weight; c.HeadWeight = r.HeadWeight; c.LegsWeight = r.LegsWeight;
        c.JowlWeight = r.JowlWeight; c.OrgansWeight = r.OrgansWeight;
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        await CarcassOperationLock.AcquireAsync(db, ct);
        var c = await db.Carcasses.SingleOrDefaultAsync(x => x.Id == id, ct);
        if (c is null) return false;
        await EnsureEditableAsync(c, ct);
        if (!await db.Carcasses.AnyAsync(x => x.SlaughterId == c.SlaughterId && x.Id != id, ct))
            throw new CarcassConflictException("Ultima carcasă a sacrificării nu poate fi ștearsă.");
        // Preserve lots with ANY traceability relationship, including their slaughter parent.
        var dedicatedLot = await db.Lots.Where(l => l.Id == c.LotId && !l.ParentLots.Any() && !l.ChildLots.Any()
            && !l.Shipments.Any() && !db.Carcasses.Any(x => x.LotId == l.Id && x.Id != id)
            && !db.Slaughters.Any(x => x.LotId == l.Id) && !db.Cuttings.Any(x => x.LotId == l.Id))
            .SingleOrDefaultAsync(ct);
        db.Carcasses.Remove(c);
        if (dedicatedLot is not null) db.Lots.Remove(dedicatedLot);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return true;
    }

    private async Task EnsureEditableAsync(Carcass c, CancellationToken ct)
    {
        if (c.Status != CarcassStatus.Available ||
            await db.CuttingCarcasses.AnyAsync(x => x.CarcassId == c.Id, ct) ||
            await db.Lots.AnyAsync(x => x.Id == c.LotId && x.ChildLots.Any(), ct) ||
            await db.Cuttings.AnyAsync(x => x.LotId == c.LotId, ct))
            throw new CarcassConflictException("Carcasa este utilizată sau are operațiuni dependente și nu poate fi modificată ori ștearsă.");
    }

    private static IQueryable<CarcassDto> Project(IQueryable<Carcass> query) => query.Select(c => new CarcassDto
    {
        Id = c.Id,
        SlaughterId = c.SlaughterId,
        SlaughterLotNumber = c.Slaughter.Lot.Number,
        SlaughterDate = c.Slaughter.SlaughterDate,
        LotId = c.LotId,
        LotNumber = c.Lot.Number,
        CreatedAt = c.CreatedAt,
        Price = c.Price,
        Status = c.Status,
        Weight = c.Weight,
        HeadWeight = c.HeadWeight,
        LegsWeight = c.LegsWeight,
        JowlWeight = c.JowlWeight,
        OrgansWeight = c.OrgansWeight,
        ConsumedWeight = c.CuttingCarcasses.Sum(x => (decimal?)x.Weight) ?? 0m
    });
}
