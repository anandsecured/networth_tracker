export function calculatePureGoldEquivalent(grams: number, purity: number) {
  return grams * purity;
}

export function calculateGoldCurrentValue(
  pureGoldEquivalent: number,
  pricePerGram24K: number | null
) {
  if (pricePerGram24K === null) {
    return null;
  }

  return pureGoldEquivalent * pricePerGram24K;
}

export function calculateGoldGainLoss(investedValue: number, currentValue: number | null) {
  if (currentValue === null) {
    return null;
  }

  return currentValue - investedValue;
}

export function calculateGoldGainPct(investedValue: number, gainLoss: number | null) {
  if (gainLoss === null || investedValue <= 0) {
    return null;
  }

  return (gainLoss / investedValue) * 100;
}
