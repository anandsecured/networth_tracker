export function calculateRetirementContribution(
  currentBalance: number,
  monthlyContribution: number | null,
  monthsElapsed: number
) {
  if (monthlyContribution === null || monthsElapsed <= 0) {
    return 0;
  }

  return monthlyContribution * monthsElapsed;
}

export function calculateRetirementGainLoss(
  currentBalance: number,
  contributedAmount: number
) {
  return currentBalance - contributedAmount;
}

export function calculateRetirementGainPct(
  contributedAmount: number,
  gainLoss: number
) {
  if (contributedAmount <= 0) {
    return null;
  }

  return (gainLoss / contributedAmount) * 100;
}
