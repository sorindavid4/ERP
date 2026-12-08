using ERP.Application.Cutting.DTOs;
using FluentAssertions;
using FluentValidation.TestHelper;

namespace ERP.Application.Tests.Validators;

public class CreateCuttingRequestValidatorTests
{
    private readonly CreateCuttingRequestValidator _validator = new();

    private static CreateCuttingRequest ValidRequest() => new()
    {
        CuttingDate = new DateTime(2026, 12, 1),
        Carcasses = [new() { CarcassId = Guid.NewGuid(), Weight = 85.5m }],
        Outputs = [new() { ProductId = Guid.NewGuid(), Quantity = 10, Weight = 12.25m }],
    };

    [Fact]
    public void Valid_request_passes()
    {
        _validator.TestValidate(ValidRequest()).ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void Missing_date_fails()
    {
        var request = ValidRequest();
        request.CuttingDate = default;

        _validator.TestValidate(request).ShouldHaveValidationErrorFor(x => x.CuttingDate);
    }

    [Fact]
    public void At_least_one_carcass_and_one_output_are_required()
    {
        var request = ValidRequest();
        request.Carcasses.Clear();
        request.Outputs.Clear();

        var result = _validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor(x => x.Carcasses);
        result.ShouldHaveValidationErrorFor(x => x.Outputs);
    }

    [Fact]
    public void Same_carcass_selected_twice_fails()
    {
        var request = ValidRequest();
        var id = Guid.NewGuid();
        request.Carcasses = [new() { CarcassId = id, Weight = 10 }, new() { CarcassId = id, Weight = 20 }];

        _validator.TestValidate(request)
            .ShouldHaveValidationErrorFor(x => x.Carcasses)
            .WithErrorMessage("Aceeași carcasă nu poate fi selectată de două ori.");
    }

    [Fact]
    public void Same_product_entered_twice_fails()
    {
        var request = ValidRequest();
        var id = Guid.NewGuid();
        request.Outputs = [new() { ProductId = id, Quantity = 1 }, new() { ProductId = id, Quantity = 2 }];

        _validator.TestValidate(request)
            .ShouldHaveValidationErrorFor(x => x.Outputs)
            .WithErrorMessage("Același produs nu poate fi introdus de două ori.");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public void Carcass_weight_must_be_positive(decimal weight)
    {
        var request = ValidRequest();
        request.Carcasses[0].Weight = weight;

        _validator.TestValidate(request).Errors
            .Should().Contain(e => e.PropertyName.EndsWith("Weight"));
    }

    [Fact]
    public void Weight_with_more_than_three_decimals_fails()
    {
        var request = ValidRequest();
        request.Carcasses[0].Weight = 10.1234m;

        _validator.TestValidate(request).IsValid.Should().BeFalse();
    }

    [Fact]
    public void Output_weight_is_optional()
    {
        var request = ValidRequest();
        request.Outputs[0].Weight = null;

        _validator.TestValidate(request).ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void Notes_longer_than_2000_characters_fail()
    {
        var request = ValidRequest();
        request.Notes = new string('x', 2001);

        _validator.TestValidate(request).ShouldHaveValidationErrorFor(x => x.Notes);
    }
}
