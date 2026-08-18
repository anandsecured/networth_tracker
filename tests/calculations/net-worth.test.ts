import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calculateCurrentUnits,
  calculateCurrentValue,
} from "../../lib/calculations/mutual-funds";
import { calculateDashboardSummary } from "../../lib/calculations/net-worth";

describe("mutual fund calculations", () => {
  it("calculates units and value from buy/sell transactions", () => {
    const units = calculateCurrentUnits([
      { type: "BUY", units: 100, amount: 10000 },
      { type: "SELL", units: 20, amount: 2200 },
    ]);

    const currentValue = calculateCurrentValue(units, 200);

    assert.equal(units, 80);
    assert.equal(currentValue, 16000);
  });

  it("returns null when NAV is unavailable", () => {
    const value = calculateCurrentValue(80, null);
    assert.equal(value, null);
  });
});

describe("net worth summary", () => {
  it("includes emergency reserve exactly once while excluding near-cash MF from normal MF", () => {
    const summary = calculateDashboardSummary({
      allocation: {
        emergencyReserve: 300000,
        mutualFunds: 700000,
        stocksEtf: 200000,
        gold: 100000,
        epf: 50000,
        ppf: 25000,
        nps: 25000,
      },
      invested: {
        mutualFunds: 650000,
        stocksEtf: 180000,
        gold: 95000,
      },
      emergency: {
        immediateCash: 0,
        invescoNearCashValue: 300000,
        targetReserve: 500000,
        essentialMonthlyExpenses: 50000,
      },
    });

    assert.equal(summary.totalNetWorth, 1400000);
    assert.equal(summary.emergencyReserve, 300000);
  });
});
