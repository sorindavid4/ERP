using ERP.Application.Slaughters.DTOs;
using ERP.Application.Slaughters.Validators;
using ERP.Application.Suppliers.DTOs;
using ERP.Application.Suppliers.Validators;
using FluentValidation.TestHelper;

namespace ERP.Application.Tests.Validators;

public class CreateSupplierValidatorTests
{
    private readonly CreateSupplierValidator _validator = new();

    [Fact]
    public void Supplier_with_name_only_is_valid()
    {
        _validator.TestValidate(new CreateSupplierRequest { Name = "Ferma Popescu SRL" })
            .ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Name_is_required(string name)
    {
        _validator.TestValidate(new CreateSupplierRequest { Name = name })
            .ShouldHaveValidationErrorFor(x => x.Name)
            .WithErrorMessage("Supplier name is required.");
    }

    [Fact]
    public void Field_length_limits_are_enforced()
    {
        var result = _validator.TestValidate(new CreateSupplierRequest
        {
            Name = new string('a', 201),
            TaxIdentificationNumber = new string('1', 51),
            RegistrationNumber = new string('J', 51),
            Address = new string('s', 501),
            PhoneNumber = new string('0', 51),
        });

        result.ShouldHaveValidationErrorFor(x => x.Name);
        result.ShouldHaveValidationErrorFor(x => x.TaxIdentificationNumber);
        result.ShouldHaveValidationErrorFor(x => x.RegistrationNumber);
        result.ShouldHaveValidationErrorFor(x => x.Address);
        result.ShouldHaveValidationErrorFor(x => x.PhoneNumber);
    }
}

public class CarcassValidatorTests
{
    private readonly CarcassValidator _validator = new();

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Carcass_weight_must_be_positive(decimal weight)
    {
        _validator.TestValidate(new CarcassRequest { Weight = weight })
            .ShouldHaveValidationErrorFor(x => x.Weight);
    }

    [Fact]
    public void Positive_weight_is_valid()
    {
        _validator.TestValidate(new CarcassRequest { Weight = 82.4m })
            .ShouldNotHaveAnyValidationErrors();
    }
}
