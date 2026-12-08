using ERP.Application.Calculations;
using FluentAssertions;

namespace ERP.Application.Tests.Reports;

public class SlaughterYieldCalculatorTests
{
    [Theory]
    [InlineData(100, 78, 78.00)]
    [InlineData(115.5, 89.25, 77.27)]
    [InlineData(3, 1, 33.33)]
    public void CalculateCarcassYield_returns_percentage_rounded_to_two_decimals(
        decimal liveWeight, decimal carcassWeight, decimal expected)
    {
        SlaughterYieldCalculator.CalculateCarcassYield(liveWeight, carcassWeight)
            .Should().Be(expected);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-10)]
    public void CalculateCarcassYield_returns_zero_when_live_weight_is_not_positive(decimal liveWeight)
    {
        SlaughterYieldCalculator.CalculateCarcassYield(liveWeight, 50)
            .Should().Be(0);
    }

    [Fact]
    public void CalculateTotalYield_includes_every_by_product()
    {
        // 78 carcass + 6 head + 2 legs + 1.5 jowl + 4.5 organs = 92 kg out of 100 kg live
        SlaughterYieldCalculator.CalculateTotalYield(100, 78, 6, 2, 1.5m, 4.5m)
            .Should().Be(92.00m);
    }

    [Fact]
    public void CalculateTotalYield_returns_zero_when_live_weight_is_zero()
    {
        SlaughterYieldCalculator.CalculateTotalYield(0, 78, 6, 2, 1.5m, 4.5m)
            .Should().Be(0);
    }

    [Fact]
    public void CalculateRawMaterialCost_multiplies_weight_by_price()
    {
        SlaughterYieldCalculator.CalculateRawMaterialCost(120.5m, 9.99m)
            .Should().Be(1203.80m);
    }

    [Theory]
    [InlineData(-1, 10)]
    [InlineData(10, -1)]
    public void CalculateRawMaterialCost_rejects_negative_inputs(decimal liveWeight, decimal pricePerKg)
    {
        var act = () => SlaughterYieldCalculator.CalculateRawMaterialCost(liveWeight, pricePerKg);

        act.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Fact]
    public void CalculateRawMaterialCostPerKgCarcass_divides_cost_by_carcass_weight()
    {
        SlaughterYieldCalculator.CalculateRawMaterialCostPerKgCarcass(1000m, 78m)
            .Should().Be(12.82m);
    }

    [Fact]
    public void CalculateRawMaterialCostPerKgCarcass_returns_zero_without_carcass_weight()
    {
        SlaughterYieldCalculator.CalculateRawMaterialCostPerKgCarcass(1000m, 0)
            .Should().Be(0);
    }
}
