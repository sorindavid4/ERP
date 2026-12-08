namespace ERP.Application.Calculations;

public static class SlaughterYieldCalculator
{
    public static decimal CalculateCarcassYield(
        decimal liveWeight,
        decimal carcassWeight)
    {
        if (liveWeight <= 0)
            return 0;

        return Math.Round(
            carcassWeight / liveWeight * 100m,
            2);
    }

    public static decimal CalculateTotalYield(
        decimal liveWeight,
        decimal carcassWeight,
        decimal headWeight,
        decimal legsWeight,
        decimal jowlWeight,
        decimal organsWeight)
    {
        if (liveWeight <= 0)
            return 0;

        var totalOutputWeight =
            carcassWeight +
            headWeight +
            legsWeight +
            jowlWeight +
            organsWeight;

        return Math.Round(
            totalOutputWeight / liveWeight * 100m,
            2);
    }

    public static decimal CalculateRawMaterialCost(
        decimal liveWeight,
        decimal pricePerKg)
    {
        if (liveWeight < 0)
            throw new ArgumentOutOfRangeException(nameof(liveWeight));

        if (pricePerKg < 0)
            throw new ArgumentOutOfRangeException(nameof(pricePerKg));

        return Math.Round(
            liveWeight * pricePerKg,
            2);
    }

    public static decimal CalculateRawMaterialCostPerKgCarcass(
        decimal rawMaterialCost,
        decimal carcassWeight)
    {
        if (carcassWeight <= 0)
            return 0;

        return Math.Round(
            rawMaterialCost / carcassWeight,
            2);
    }
}
