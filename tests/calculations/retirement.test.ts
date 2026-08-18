import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calculateRetirementContribution,
  calculateRetirementGainLoss,
  calculateRetirementGainPct,
} from "../../lib/calculations/retirement";

describe("retirement calculations", () => {
  it("calculates contribution and gain/loss", () => {
    const contributed = calculateRetirementContribution(500000, 10000, 24);
    const gain = calculateRetirementGainLoss(500000, contributed);
    const gainPct = calculateRetirementGainPct(contributed, gain);

    assert.equal(contributed, 240000);
    assert.equal(gain, 260000);
    assert.equal(Number((gainPct ?? 0).toFixed(2)), 108.33);
  });

  it("handles missing monthly contribution", () => {
    const contributed = calculateRetirementContribution(500000, null, 24);
    const gain = calculateRetirementGainLoss(500000, contributed);
    const gainPct = calculateRetirementGainPct(contributed, gain);

    assert.equal(contributed, 0);
    assert.equal(gain, 500000);
    assert.equal(gainPct, null);
  });

  it("handles zero contributed amount for gain percentage", () => {
    const gainPct = calculateRetirementGainPct(0, 100000);

    assert.equal(gainPct, null);
  });
});
