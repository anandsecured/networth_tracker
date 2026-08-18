export type AssetAllocationKey =
  | "emergencyReserve"
  | "mutualFunds"
  | "stocksEtf"
  | "gold"
  | "epf"
  | "ppf"
  | "nps";

export type AllocationValues = Record<AssetAllocationKey, number>;

export type InvestmentValues = {
  mutualFunds: number;
  stocksEtf: number;
  gold: number;
};

export type EmergencyInputs = {
  immediateCash: number;
  invescoNearCashValue: number;
  targetReserve: number;
  essentialMonthlyExpenses: number;
};

export type DashboardInput = {
  allocation: AllocationValues;
  invested: InvestmentValues;
  emergency: EmergencyInputs;
};

export type DashboardSummary = {
  totalNetWorth: number;
  investmentValue: number;
  emergencyReserve: number;
  totalGainLoss: number;
  investmentReturnPct: number;
  emergencyFundingPct: number;
  emergencyCoverageMonths: number;
};
