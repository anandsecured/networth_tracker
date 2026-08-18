import type { DashboardInput } from "@/lib/calculations/types";

// Demo-only values for Phase 1 UI validation.
export const phaseOneDemoData: DashboardInput = {
  allocation: {
    emergencyReserve: 315000,
    mutualFunds: 840000,
    stocksEtf: 420000,
    gold: 180000,
    epf: 260000,
    ppf: 110000,
    nps: 95000,
  },
  invested: {
    mutualFunds: 760000,
    stocksEtf: 385000,
    gold: 160000,
  },
  emergency: {
    immediateCash: 15000,
    invescoNearCashValue: 300000,
    targetReserve: 500000,
    essentialMonthlyExpenses: 62500,
  },
};
