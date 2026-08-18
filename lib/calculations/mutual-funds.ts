export type MutualFundTxnType = "BUY" | "SELL";

export type MutualFundTransactionInput = {
  type: MutualFundTxnType;
  units: number;
  amount: number;
};

export function calculateCurrentUnits(transactions: MutualFundTransactionInput[]) {
  const bought = transactions
    .filter((txn) => txn.type === "BUY")
    .reduce((sum, txn) => sum + txn.units, 0);

  const sold = transactions
    .filter((txn) => txn.type === "SELL")
    .reduce((sum, txn) => sum + txn.units, 0);

  return bought - sold;
}

export function calculateInvestedCapital(transactions: MutualFundTransactionInput[]) {
  const buys = transactions
    .filter((txn) => txn.type === "BUY")
    .reduce((sum, txn) => sum + txn.amount, 0);

  const sells = transactions
    .filter((txn) => txn.type === "SELL")
    .reduce((sum, txn) => sum + txn.amount, 0);

  return buys - sells;
}

export function calculateCurrentValue(units: number, latestNav: number | null) {
  if (latestNav === null) {
    return null;
  }

  return units * latestNav;
}
