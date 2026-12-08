using ERP.Domain.ValueObjects.Products.Enums;

namespace ERP.Domain.Entities;

public class Product
{
    public Guid Id { get; set; }

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public string Description { get; set; } = string.Empty;

    public UnitOfMeasure UnitOfMeasure { get; set; }

    public bool IsActive { get; set; } = true;
}