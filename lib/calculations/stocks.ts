export function calculateStockInvestedValue(quantity: number, averageCost: number) {
  return quantity * averageCost;
}

export function calculateStockCurrentValue(quantity: number, currentPrice: number | null) {
  if (currentPrice === null) {
    return null;
  }

  return quantity * currentPrice;
}

export function calculateStockGainLoss(investedValue: number, currentValue: number | null) {
  if (currentValue === null) {
    return null;
  }

  return currentValue - investedValue;
}

export function calculateStockGainPct(investedValue: number, gainLoss: number | null) {
  if (gainLoss === null || investedValue <= 0) {
    return null;
  }

  return (gainLoss / investedValue) * 100;
}
