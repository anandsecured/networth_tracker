import type { DashboardInput, DashboardSummary } from "@/lib/calculations/types";

export function calculateDashboardSummary(input: DashboardInput): DashboardSummary {
  const totalNetWorth = Object.values(input.allocation).reduce((sum, value) => sum + value, 0);

  const investmentValue =
    input.allocation.mutualFunds +
    input.allocation.stocksEtf +
    input.allocation.gold +
    input.allocation.epf +
    input.allocation.ppf +
    input.allocation.nps;

  const investedCapital =
    input.invested.mutualFunds + input.invested.stocksEtf + input.invested.gold;

  const trackedCurrentValue =
    input.allocation.mutualFunds + input.allocation.stocksEtf + input.allocation.gold;

  const totalGainLoss = trackedCurrentValue - investedCapital;

  const investmentReturnPct = investedCapital > 0 ? (totalGainLoss / investedCapital) * 100 : 0;

  const emergencyFundingPct =
    input.emergency.targetReserve > 0
      ? (input.allocation.emergencyReserve / input.emergency.targetReserve) * 100
      : 0;

  const emergencyCoverageMonths =
    input.emergency.essentialMonthlyExpenses > 0
      ? input.allocation.emergencyReserve / input.emergency.essentialMonthlyExpenses
      : 0;

  return {
    totalNetWorth,
    investmentValue,
    emergencyReserve: input.allocation.emergencyReserve,
    totalGainLoss,
    investmentReturnPct,
    emergencyFundingPct,
    emergencyCoverageMonths,
  };
}
