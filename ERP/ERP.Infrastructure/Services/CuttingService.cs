using ERP.Application.Cutting;
using ERP.Application.Cutting.DTOs;
using ERP.Application.Lots;
using ERP.Domain.ValueObjects.Lots.Enums;
using ERP.Domain.ValueObjects.Products.Enums;
using ERP.Infrastructure.Persistence.Entities;
using ERP.Infrastructure.Persistence;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using ERP.Domain.ValueObjects.Slaughter;
using System.Data;

namespace ERP.Infrastructure.Services
{
    public class CuttingService : ICuttingService
    {
        private readonly AppDbContext _context;
        private readonly ERP.Application.Carcasses.ICarcassService _carcassService;
        private readonly ILotNumberService _lotNumberService;
        private readonly IValidator<CreateCuttingRequest> _validator;

        public CuttingService(
            AppDbContext context,
            ILotNumberService lotNumberService,
            IValidator<CreateCuttingRequest> validator, ERP.Application.Carcasses.ICarcassService carcassService)
        {
            _context = context;
            _carcassService = carcassService;
            _lotNumberService = lotNumberService;
            _validator = validator;
        }

        public async Task<Guid> CreateAsync(
            CreateCuttingRequest request,
            CancellationToken cancellationToken = default)
        {
            await _validator.ValidateAndThrowAsync(
                request,
                cancellationToken);

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable,
                    cancellationToken);

            await CarcassOperationLock.AcquireAsync(_context, cancellationToken);

            var carcassIds = request.Carcasses
                .Select(x => x.CarcassId)
                .ToList();

            var carcasses = await _context.Carcasses
                .Where(x => carcassIds.Contains(x.Id))
                .ToListAsync(cancellationToken);

            if (carcasses.Count != carcassIds.Count)
            {
                throw new ValidationException(
                    "Una sau mai multe carcase nu exista.");
            }

            var consumedWeights = await _context.CuttingCarcasses
                .Where(x => carcassIds.Contains(x.CarcassId))
                .GroupBy(x => x.CarcassId)
                .Select(group => new
                {
                    CarcassId = group.Key,
                    Weight = group.Sum(x => x.Weight)
                })
                .ToDictionaryAsync(
                    x => x.CarcassId,
                    x => x.Weight,
                    cancellationToken);

            var carcassesById = carcasses.ToDictionary(x => x.Id);

            foreach (var item in request.Carcasses)
            {
                var carcass = carcassesById[item.CarcassId];

                if (carcass.Status != CarcassStatus.Available &&
                    carcass.Status != CarcassStatus.PartiallyCut)
                {
                    throw new ValidationException(
                        $"Carcasa {carcass.Id} nu este disponibila pentru tran?are.");
                }

                var consumedWeight =
                    consumedWeights.GetValueOrDefault(carcass.Id);

                var availableWeight = carcass.Weight - consumedWeight;

                if (item.Weight > availableWeight)
                {
                    throw new ValidationException(
                        $"Carcasa {carcass.Id} are disponibile " +
                        $"{availableWeight:0.###} kg.");
                }
            }

            var productIds = request.Outputs
                .Select(x => x.ProductId)
                .ToList();

            var products = await _context.Products
                .Where(x => productIds.Contains(x.Id))
                .ToDictionaryAsync(x => x.Id, cancellationToken);

            if (products.Count != productIds.Count)
            {
                throw new ValidationException(
                    "Unul sau mai multe produse nu exista.");
            }

            var outputs = new List<CuttingOutput>();

            foreach (var item in request.Outputs)
            {
                var product = products[item.ProductId];

                if (!product.IsActive)
                {
                    throw new ValidationException(
                        $"Produsul {product.Name} este inactiv.");
                }

                decimal weight;

                switch (product.UnitOfMeasure)
                {
                    case UnitOfMeasure.Kg:
                        if (item.Weight.HasValue &&
                            item.Weight.Value != item.Quantity)
                        {
                            throw new ValidationException(
                                $"Pentru {product.Name}, greutatea trebuie " +
                                "sa fie egala cu cantitatea în kg.");
                        }

                        weight = item.Quantity;
                        break;

                    case UnitOfMeasure.Piece:
                        if (item.Quantity != decimal.Truncate(item.Quantity))
                        {
                            throw new ValidationException(
                                $"Cantitatea pentru {product.Name} " +
                                "trebuie sa fie un numar întreg.");
                        }

                        if (!item.Weight.HasValue)
                        {
                            throw new ValidationException(
                                $"Introdu greutatea pentru {product.Name}.");
                        }

                        weight = item.Weight.Value;
                        break;

                    default:
                        throw new ValidationException(
                            $"Unitatea produsului {product.Name} nu este acceptata.");
                }

                outputs.Add(new CuttingOutput
                {
                    ProductId = product.Id,
                    Quantity = item.Quantity,
                    Weight = weight,
                    PriceAtTimeOfCut = product.Price
                });
            }

            var inputWeight = request.Carcasses.Sum(x => x.Weight);
            var outputWeight = outputs.Sum(x => x.Weight);

            if (outputWeight > inputWeight)
            {
                throw new ValidationException(
                    "Greutatea produselor ob?inute nu poate depa?i " +
                    "greutatea carcaselor consumate.");
            }

            // Pastram legatura cu loturile efective ale carcaselor.
            var parentLotIds = carcasses
                .Select(x => x.LotId)
                .Distinct()
                .ToList();

            var parentLots = await _context.Lots
                .Where(x => parentLotIds.Contains(x.Id))
                .ToListAsync(cancellationToken);

            var now = DateTime.UtcNow;

            var cutting = new Cutting
            {
                CuttingDate = request.CuttingDate,
                CreatedAt = now,
                Notes = request.Notes?.Trim(),

                Lot = new Lot
                {
                    Number = await _lotNumberService.GenerateAsync(
                        LotType.Cutting),

                    CreatedAt = now,
                    Type = LotType.Cutting,
                    ParentLots = parentLots
                },

                Outputs = outputs
            };

            foreach (var item in request.Carcasses)
            {
                var carcass = carcassesById[item.CarcassId];

                cutting.CuttingCarcasses.Add(new CuttingCarcass
                {
                    Carcass = carcass,
                    Weight = item.Weight
                });

                var previouslyConsumed =
                    consumedWeights.GetValueOrDefault(carcass.Id);

                var remainingWeight =
                    carcass.Weight - previouslyConsumed - item.Weight;

                carcass.Status = remainingWeight == 0
                    ? CarcassStatus.Cut
                    : CarcassStatus.PartiallyCut;
            }

            _context.Cuttings.Add(cutting);

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return cutting.Id;
        }

        public Task<List<AvailableCarcassResponse>> GetAvailableCarcassesAsync(CancellationToken cancellationToken = default)
            => _carcassService.GetAvailableAsync(cancellationToken);
    }
}
