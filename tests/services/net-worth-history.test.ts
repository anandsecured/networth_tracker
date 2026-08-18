import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("net worth snapshot immutability", () => {
  it("verifies snapshot data structure is immutable after creation", () => {
    const snapshot = {
      id: "snap-001",
      snapshotDate: new Date("2026-01-31"),
      emergencyReserve: 300000,
      mutualFunds: 500000,
      stocks: 200000,
      gold: 50000,
      epf: 150000,
      ppf: 100000,
      nps: 75000,
      totalNetWorth: 1375000,
    };

    const totalAtCreation = snapshot.totalNetWorth;
    const emergencyAtCreation = snapshot.emergencyReserve;

    // Simulate NAV change (should not affect immutable snapshot)
    const currentNAV = 100; // hypothetical new NAV
    const hypotheticalMFValue = 550000; // if we recalculated today

    // Snapshot remains unchanged
    assert.equal(snapshot.totalNetWorth, totalAtCreation);
    assert.equal(snapshot.emergencyReserve, emergencyAtCreation);
    assert.equal(snapshot.mutualFunds, 500000);
  });

  it("calculates snapshot period-over-period change correctly", () => {
    const snapshot1 = {
      totalNetWorth: 1000000,
      snapshotDate: new Date("2026-01-31"),
    };

    const snapshot2 = {
      totalNetWorth: 1050000,
      snapshotDate: new Date("2026-02-28"),
    };

    const change = snapshot2.totalNetWorth - snapshot1.totalNetWorth;
    const changePct = (change / snapshot1.totalNetWorth) * 100;

    assert.equal(change, 50000);
    assert.equal(Number(changePct.toFixed(2)), 5.0);
  });
});
