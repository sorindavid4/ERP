using ERP.Application.Product.DTOs;
using ERP.Application.Products.Interfaces;
using ERP.Domain.Entities;
using ERP.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class ProductService : IProductService
{
    private readonly AppDbContext _context;

    public ProductService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<ProductDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Products
            .AsNoTracking()
            .OrderBy(p => p.Name)
            .Select(p => new ProductDto
            {
                Id = p.Id,
                Code = p.Code,
                Name = p.Name,
                Description = p.Description,
                UnitOfMeasure = p.UnitOfMeasure,
                IsActive = p.IsActive,
                Price = p.Price,
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<ProductDto?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Products
            .AsNoTracking()
            .Where(p => p.Id == id)
            .Select(p => new ProductDto {
                Id = p.Id,
                Code = p.Code,
                Name = p.Name,
                Description = p.Description,
                UnitOfMeasure = p.UnitOfMeasure,
                IsActive = p.IsActive,
                Price = p.Price
            })
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<ProductDto> CreateAsync(
        CreateProductRequest request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code.Trim();

        var codeExists = await _context.Products
            .AnyAsync(p => p.Code == code, cancellationToken);

        if (codeExists)
        {
            throw new InvalidOperationException(
                $"Există deja un produs cu codul '{code}'.");
        }

        var product = new Product
        {
            Id = Guid.NewGuid(),
            Code = code,
            Name = request.Name.Trim(),
            Description = NormalizeDescription(request.Description),
            UnitOfMeasure = request.UnitOfMeasure,
            Price = request.Price,
            IsActive = true
        };

        _context.Products.Add(product);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(product);
    }

    public async Task<bool> UpdateAsync(
        Guid id,
        UpdateProductRequest request,
        CancellationToken cancellationToken = default)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

        if (product is null)
            return false;

        var code = request.Code.Trim();

        var codeExists = await _context.Products
            .AnyAsync(
                p => p.Id != id && p.Code == code,
                cancellationToken);

        if (codeExists)
        {
            throw new InvalidOperationException(
                $"Există deja un produs cu codul '{code}'.");
        }

        product.Code = code;
        product.Name = request.Name.Trim();
        product.Description = NormalizeDescription(request.Description);
        product.UnitOfMeasure = request.UnitOfMeasure;
        product.Price = request.Price;

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

        if (product is null)
            return false;

        // Dezactivare logică, pentru păstrarea istoricului.
        product.IsActive = false;

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    public async Task<bool> ActivateAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

        if (product is null)
            return false;

        // Dezactivare logică, pentru păstrarea istoricului.
        product.IsActive = true;

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static ProductDto MapToDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            Code = product.Code,
            Name = product.Name,
            Description = product.Description,
            UnitOfMeasure = product.UnitOfMeasure,
            IsActive = product.IsActive,
            Price = product.Price,
        };
    }

    private static string NormalizeDescription(string? description)
    {
        return string.IsNullOrWhiteSpace(description)
            ? string.Empty
            : description.Trim();
    }
}