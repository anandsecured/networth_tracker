import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calculateStockCurrentValue,
  calculateStockGainLoss,
  calculateStockGainPct,
  calculateStockInvestedValue,
} from "../../lib/calculations/stocks";

describe("stock calculations", () => {
  it("calculates invested/current/gain correctly", () => {
    const invested = calculateStockInvestedValue(10, 100);
    const current = calculateStockCurrentValue(10, 120);
    const gain = calculateStockGainLoss(invested, current);
    const gainPct = calculateStockGainPct(invested, gain);

    assert.equal(invested, 1000);
    assert.equal(current, 1200);
    assert.equal(gain, 200);
    assert.equal(Number(gainPct?.toFixed(2)), 20);
  });

  it("handles missing current price", () => {
    const current = calculateStockCurrentValue(10, null);
    const gain = calculateStockGainLoss(1000, current);
    const gainPct = calculateStockGainPct(1000, gain);

    assert.equal(current, null);
    assert.equal(gain, null);
    assert.equal(gainPct, null);
  });
});
