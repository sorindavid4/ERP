using ERP.Application.Lots;
using ERP.Application.Shipments.DTOs;
using ERP.Domain.ValueObjects.Animals.Enums;
using ERP.Domain.ValueObjects.Lots.Enums;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class ShipmentService : IShipmentService
{
    private readonly AppDbContext _dbContext;
    private readonly ILotNumberService _lotNumberService;

    public ShipmentService(
        AppDbContext dbContext,
        ILotNumberService lotNumberService)
    {
        _dbContext = dbContext;
        _lotNumberService = lotNumberService;
    }

    public async Task<IReadOnlyList<ShipmentResponse>> GetAllAsync()
    {
        return await _dbContext.Shipments
            .AsNoTracking()
            .OrderByDescending(x => x.ArrivalDate)
            .Select(x => new ShipmentResponse
            {
                Id = x.Id,
                SupplierId = x.SupplierId,
                SupplierName = x.Supplier.Name,
                LotId = x.LotId,
                LotNumber = x.Lot.Number,
                ArrivalDate = x.ArrivalDate,
                DriverName = x.DriverName,
                VehicleRegistrationNumber =
                    x.VehicleRegistrationNumber,
                DocumentNumber = x.DocumentNumber,
                AnimalsCount = x.Animals.Count(),
                LiveAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Received).Count(),
                DeadAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Dead).Count(),
                SlaughteredAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Slaughtered).Count(),
                AnimalsLiveWeight = x.AnimalsLiveWeight,
                BuyingPrice = x.BuyingPrice,
                Cost = x.Cost,
                OtherCosts = x.OtherCosts
            })
            .ToListAsync();
    }

    public async Task<ShipmentResponse> ReceiveShipmentAsync(
        ReceiveShipmentRequest request)
    {
        var supplierExists = await _dbContext.Suppliers
            .AnyAsync(x => x.Id == request.SupplierId);

        if (!supplierExists)
        {
            throw new InvalidOperationException(
                $"Supplier with id '{request.SupplierId}' was not found.");
        }

        var lotNumber = await _lotNumberService
            .GenerateAsync(LotType.Shipment);

        var lot = new Lot
        {
            Number = lotNumber,
            CreatedAt = DateTime.UtcNow,
            Type = LotType.Shipment
        };

        var shipment = new Shipment
        {
            SupplierId = request.SupplierId,
            Lot = lot,
            ArrivalDate = request.ArrivalDate,
            DriverName = request.DriverName,
            VehicleRegistrationNumber = request.VehicleRegistrationNumber,
            DocumentNumber = request.DocumentNumber,
            AnimalsLiveWeight = request.AnimalsLiveWeight,
            BuyingPrice = request.BuyingPrice,
            Cost = request.Cost,
            OtherCosts = request.OtherCosts,
        };

        for (var i = 0; i < request.AnimalsCount; i++)
        {
            shipment.Animals.Add(new Animal
            {
                Shipment = shipment,
                Status = AnimalStatus.Received,
                ReceivedAt = shipment.ArrivalDate
            });
        }

        _dbContext.Lots.Add(lot);
        _dbContext.Shipments.Add(shipment);

        await _dbContext.SaveChangesAsync();

        return new ShipmentResponse
        {
            Id = shipment.Id,
            SupplierId = shipment.SupplierId,
            LotId = lot.Id,
            LotNumber = lot.Number,
            ArrivalDate = shipment.ArrivalDate,
            DriverName = shipment.DriverName,
            VehicleRegistrationNumber = shipment.VehicleRegistrationNumber,
            DocumentNumber = shipment.DocumentNumber,
            AnimalsLiveWeight = shipment.AnimalsLiveWeight,
            BuyingPrice = shipment.BuyingPrice,
            Cost = shipment.Cost,
            OtherCosts = shipment.OtherCosts,
            AnimalsCount = shipment.Animals.Count(),
        };
    }

    public async Task<ShipmentResponse?> GetByIdAsync(Guid id)
    {
        return await _dbContext.Shipments
            .AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new ShipmentResponse
            {
                Id = x.Id,
                SupplierId = x.SupplierId,
                SupplierName = x.Supplier.Name,
                LotId = x.LotId,
                LotNumber = x.Lot.Number,
                ArrivalDate = x.ArrivalDate,
                DepartureDate = x.DepartureDate,
                DriverName = x.DriverName,
                VehicleRegistrationNumber = x.VehicleRegistrationNumber,
                DocumentNumber = x.DocumentNumber,
                AnimalsCount = x.Animals.Count(),
                LiveAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Received).Count(),
                DeadAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Dead).Count(),
                SlaughteredAnimalsCount = x.Animals.Where(x => x.Status == AnimalStatus.Slaughtered).Count(),
                AnimalsLiveWeight = x.AnimalsLiveWeight,
                BuyingPrice = x.BuyingPrice,
                Cost = x.Cost,
                OtherCosts = x.OtherCosts,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<bool> UpdateAsync(
    Guid id,
    UpdateShipmentRequest request)
    {
        var shipment = await _dbContext.Shipments
            .FirstOrDefaultAsync(x => x.Id == id);

        if (shipment == null)
            return false;

        var supplierExists = await _dbContext.Suppliers
            .AnyAsync(x => x.Id == request.SupplierId);

        if (!supplierExists)
        {
            throw new InvalidOperationException(
                $"Supplier with id '{request.SupplierId}' was not found.");
        }

        shipment.SupplierId = request.SupplierId;
        shipment.ArrivalDate = request.ArrivalDate;
        shipment.DepartureDate = request.DepartureDate;
        shipment.DriverName = request.DriverName;
        shipment.VehicleRegistrationNumber = request.VehicleRegistrationNumber;
        shipment.DocumentNumber = request.DocumentNumber;
        shipment.AnimalsLiveWeight = request.AnimalsLiveWeight;
        shipment.BuyingPrice = request.BuyingPrice;
        shipment.Cost = request.Cost;
        shipment.OtherCosts = request.OtherCosts;

        await _dbContext.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var shipment = await _dbContext.Shipments
            .Include(x => x.Animals)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (shipment == null)
            return false;

        _dbContext.Animals.RemoveRange(shipment.Animals);
        _dbContext.Shipments.Remove(shipment);

        await _dbContext.SaveChangesAsync();

        return true;
    }
}
