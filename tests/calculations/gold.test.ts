import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calculateGoldCurrentValue,
  calculateGoldGainLoss,
  calculateGoldGainPct,
  calculatePureGoldEquivalent,
} from "../../lib/calculations/gold";

describe("gold calculations", () => {
  it("calculates pure equivalent, current value and gain", () => {
    const pure = calculatePureGoldEquivalent(100, 0.916);
    const current = calculateGoldCurrentValue(pure, 8000);
    const gain = calculateGoldGainLoss(700000, current);
    const pct = calculateGoldGainPct(700000, gain);

    assert.equal(Number(pure.toFixed(3)), 91.6);
    assert.equal(Number((current ?? 0).toFixed(2)), 732800);
    assert.equal(Number((gain ?? 0).toFixed(2)), 32800);
    assert.equal(Number((pct ?? 0).toFixed(2)), 4.69);
  });

  it("handles missing gold price", () => {
    const current = calculateGoldCurrentValue(91.6, null);
    const gain = calculateGoldGainLoss(700000, current);
    const pct = calculateGoldGainPct(700000, gain);

    assert.equal(current, null);
    assert.equal(gain, null);
    assert.equal(pct, null);
  });
});
