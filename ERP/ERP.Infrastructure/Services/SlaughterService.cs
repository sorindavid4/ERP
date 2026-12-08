using ERP.Application.Lots;
using ERP.Application.Slaughters;
using ERP.Application.Slaughters.DTOs;
using ERP.Domain.ValueObjects.Animals.Enums;
using ERP.Domain.ValueObjects.Lots.Enums;
using ERP.Domain.ValueObjects.Slaughter;
using ERP.Infrastructure.Persistence;
using ERP.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services
{
    public class SlaughterService : ISlaughterService
    {
        private readonly AppDbContext _dbContext;
        private readonly ILotNumberService _lotNumberService;

        public SlaughterService(AppDbContext dbContext, ILotNumberService lotNumberService)
        {
            _dbContext = dbContext;
            _lotNumberService = lotNumberService;
        }

        public async Task<SlaughterResponse> CreateAsync(CreateSlaughterRequest request)
        {
            await using var transaction =
                await _dbContext.Database.BeginTransactionAsync();

            var shipmentIds = request.Shipments
                .Select(x => x.ShipmentId)
                .Distinct()
                .ToList();

            var shipments = await _dbContext.Shipments
                .Include(x => x.Lot)
                .Where(x => shipmentIds.Contains(x.Id))
                .ToListAsync();

            if (shipments.Count != shipmentIds.Count)
            {
                var foundIds = shipments
                    .Select(x => x.Id)
                    .ToHashSet();

                var missingIds = shipmentIds
                    .Where(x => !foundIds.Contains(x))
                    .ToList();

                throw new InvalidOperationException(
                    $"The following shipments were not found: " +
                    $"{string.Join(", ", missingIds)}");
            }

            // 3. Validate available animals
            foreach (var shipmentRequest in request.Shipments)
            {
                var availableAnimalsCount =
                    await _dbContext.Animals
                        .CountAsync(x =>
                            x.ShipmentId == shipmentRequest.ShipmentId &&
                            x.Status == AnimalStatus.Received);

                if (shipmentRequest.AnimalsCount > availableAnimalsCount)
                {
                    var shipment = shipments.First(
                        x => x.Id == shipmentRequest.ShipmentId);

                    throw new InvalidOperationException(
                        $"Shipment '{shipment.Lot.Number}' has only " +
                        $"{availableAnimalsCount} animals available for slaughter.");
                }
            }

            // 4. Create Slaughter Lot
            var slaughterLotNumber =
                await _lotNumberService.GenerateAsync(
                    LotType.Slaughter);

            var slaughterLot = new Lot
            {
                Number = slaughterLotNumber,
                CreatedAt = DateTime.UtcNow,
                Type = LotType.Slaughter
            };

            // 5. Add source Shipment Lots as Parent Lots
            foreach (var shipment in shipments)
            {
                slaughterLot.ParentLots.Add(shipment.Lot);
            }

            // 6. Create Slaughter
            var slaughter = new Slaughter
            {
                Lot = slaughterLot,
                SlaughterDate = request.SlaughterDate,
                DsvCost = request.DsvCost,
                SalariesCost = request.SalariesCost
            };

            // 7. Select animals and mark them as Slaughtered
            foreach (var shipmentRequest in request.Shipments)
            {
                var animals = await _dbContext.Animals
                    .Where(x =>
                        x.ShipmentId == shipmentRequest.ShipmentId &&
                        x.Status == AnimalStatus.Received)
                    .OrderBy(x => x.ReceivedAt)
                    .Take(shipmentRequest.AnimalsCount)
                    .ToListAsync();

                foreach (var animal in animals)
                {
                    animal.Status = AnimalStatus.Slaughtered;
                }

                // 8. Store how many animals came from each Shipment
                slaughter.SlaughterShipments.Add(new SlaughterShipment
                {
                    ShipmentId = shipmentRequest.ShipmentId,
                    AnimalsCount = shipmentRequest.AnimalsCount,
                    LiveWeight = shipmentRequest.LiveWeight
                });
            }

            // 9. Create Carcasses
            var carcassLotNumbers = await _lotNumberService.GenerateManyAsync(
                                        LotType.Carcass,
                                        request.Carcasses.Count);

            for (var i = 0; i < request.Carcasses.Count; i++)
            {
                var carcassRequest = request.Carcasses[i];

                var carcassLot = new Lot
                {
                    Number = carcassLotNumbers[i],
                    CreatedAt = DateTime.UtcNow,
                    Type = LotType.Carcass
                };

                carcassLot.ParentLots.Add(slaughterLot);

                var carcass = new Carcass
                {
                    Slaughter = slaughter,
                    Lot = carcassLot,
                    Weight = carcassRequest.Weight,
                    OrgansWeight = carcassRequest.OrgansWeight,
                    Price = carcassRequest.Price,
                    HeadWeight = carcassRequest.HeadWeight,
                    LegsWeight = carcassRequest.LegsWeight,
                    JowlWeight = carcassRequest.JowlWeight,
                    CreatedAt = DateTime.UtcNow,
                    Status = CarcassStatus.Available
                };

                slaughter.Carcasses.Add(carcass);
            }

            _dbContext.Slaughters.Add(slaughter);
            await _dbContext.SaveChangesAsync();
            await transaction.CommitAsync();

            return new SlaughterResponse
            {
                Id = slaughter.Id,

                LotId = slaughterLot.Id,
                LotNumber = slaughterLot.Number,

                SlaughterDate = slaughter.SlaughterDate,
                DsvCost = slaughter.DsvCost,
                SalariesCost = slaughter.SalariesCost,

                Shipments = slaughter.SlaughterShipments
                    .Select(x => new SlaughterShipmentResponse
                    {
                        ShipmentId = x.ShipmentId,
                        ShipmentLotNumber = x.Shipment.Lot.Number,
                        AnimalsCount = x.AnimalsCount,
                        LiveWeight = x.LiveWeight
                    })
                    .ToList(),

                Carcasses = slaughter.Carcasses
                    .Select(x => new CarcassResponse
                    {
                        Id = x.Id,
                        LotId = x.LotId,
                        LotNumber = x.Lot.Number,
                        Weight = x.Weight,
                        Price = x.Price,
                        CreatedAt = x.CreatedAt,
                        Status = x.Status
                    })
                    .ToList()
            };
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            await using var transaction =
                await _dbContext.Database.BeginTransactionAsync();

            var slaughter = await _dbContext.Slaughters
                .Include(x => x.SlaughterShipments)
                .Include(x => x.Carcasses)
                    .ThenInclude(x => x.Lot)
                .Include(x => x.Lot)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (slaughter == null)
                return false;

            // Restore animals to Received
            foreach (var slaughterShipment in slaughter.SlaughterShipments)
            {
                var animals = await _dbContext.Animals
                    .Where(x =>
                        x.ShipmentId == slaughterShipment.ShipmentId &&
                        x.Status == AnimalStatus.Slaughtered)
                    .OrderBy(x => x.ReceivedAt)
                    .Take(slaughterShipment.AnimalsCount)
                    .ToListAsync();

                foreach (var animal in animals)
                {
                    animal.Status = AnimalStatus.Received;
                }
            }

            // Delete SlaughterShipment records
            _dbContext.SlaughterShipments.RemoveRange(
                slaughter.SlaughterShipments);

            // Delete carcasses
            _dbContext.Carcasses.RemoveRange(
                slaughter.Carcasses);

            // Delete carcass lots
            foreach (var carcass in slaughter.Carcasses)
            {
                _dbContext.Lots.Remove(carcass.Lot);
            }

            // Delete slaughter
            _dbContext.Slaughters.Remove(slaughter);

            // Delete slaughter lot
            _dbContext.Lots.Remove(slaughter.Lot);

            await _dbContext.SaveChangesAsync();

            await transaction.CommitAsync();

            return true;
        }

        public async Task<IReadOnlyList<SlaughterResponse>> GetAllAsync()
        {
            return await _dbContext.Slaughters
                .AsNoTracking()
                .OrderByDescending(x => x.SlaughterDate)
                .Select(x => new SlaughterResponse
                {
                    Id = x.Id,

                    LotId = x.LotId,
                    LotNumber = x.Lot.Number,

                    SlaughterDate = x.SlaughterDate,
                    DsvCost = x.DsvCost,
                    SalariesCost = x.SalariesCost,

                    Shipments = x.SlaughterShipments
                        .Select(s => new SlaughterShipmentResponse
                        {
                            ShipmentId = s.ShipmentId,
                            ShipmentLotNumber = s.Shipment.Lot.Number,
                            AnimalsCount = s.AnimalsCount,
                            LiveWeight = s.LiveWeight
                        })
                        .ToList(),

                    Carcasses = x.Carcasses
                        .Select(c => new CarcassResponse
                        {
                            Id = c.Id,
                            LotId = c.LotId,
                            LotNumber = c.Lot.Number,
                            Weight = c.Weight,
                            Price = c.Price,
                            CreatedAt = c.CreatedAt,
                            Status = c.Status
                        })
                        .ToList()
                })
                .ToListAsync();
        }

        public async Task<SlaughterResponse?> GetByIdAsync(Guid id)
        {
            var slaughter = await _dbContext.Slaughters
                .AsNoTracking()
                .Include(x => x.Lot)
                .Include(x => x.SlaughterShipments)
                    .ThenInclude(x => x.Shipment)
                        .ThenInclude(x => x.Lot)
                .Include(x => x.Carcasses)
                    .ThenInclude(x => x.Lot)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (slaughter == null)
                return null;

            return new SlaughterResponse
            {
                Id = slaughter.Id,
                LotId = slaughter.LotId,
                LotNumber = slaughter.Lot.Number,
                SlaughterDate = slaughter.SlaughterDate,
                DsvCost = slaughter.DsvCost,
                SalariesCost = slaughter.SalariesCost,

                Shipments = slaughter.SlaughterShipments
                    .Select(x => new SlaughterShipmentResponse
                    {
                        ShipmentId = x.ShipmentId,
                        ShipmentLotNumber = x.Shipment.Lot.Number,
                        AnimalsCount = x.AnimalsCount,
                        LiveWeight = x.LiveWeight
                    })
                    .ToList(),

                Carcasses = slaughter.Carcasses
                    .Select(x => new CarcassResponse
                    {
                        Id = x.Id,
                        LotId = x.LotId,
                        LotNumber = x.Lot.Number,
                        Weight = x.Weight,
                        Price = x.Price,
                        CreatedAt = x.CreatedAt,
                        Status = x.Status
                    })
                    .ToList()
            };
        }
    }
}
