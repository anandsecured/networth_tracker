import { RetirementAccountType } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { getEmergencyFundSummary } from "@/lib/services/emergency-fund";
import { getMutualFundHoldings } from "@/lib/services/mutual-funds";
import { toNumber } from "@/lib/services/number";
import { getStockPositions } from "@/lib/services/stocks";
import { getGoldPositions } from "@/lib/services/gold";

export async function getDashboardData() {
  const [holdings, emergency, retirementAccounts, stockPositions, goldPositions] = await Promise.all([
    getMutualFundHoldings(),
    getEmergencyFundSummary(),
    prisma.retirementAccount.findMany(),
    getStockPositions(),
    getGoldPositions(),
  ]);

  const normalMutualFunds = holdings.filter((holding) => holding.category === "INVESTMENT");
  const normalMutualFundValue = normalMutualFunds.reduce(
    (sum, holding) => sum + (holding.currentValue ?? 0),
    0
  );
  const normalMutualFundInvested = normalMutualFunds.reduce(
    (sum, holding) => sum + holding.investedCapital,
    0
  );

  const retirement = {
    epf: retirementAccounts
      .filter((account) => account.type === RetirementAccountType.EPF)
      .reduce((sum, account) => sum + toNumber(account.currentBalance), 0),
    ppf: retirementAccounts
      .filter((account) => account.type === RetirementAccountType.PPF)
      .reduce((sum, account) => sum + toNumber(account.currentBalance), 0),
    nps: retirementAccounts
      .filter((account) => account.type === RetirementAccountType.NPS)
      .reduce((sum, account) => sum + toNumber(account.currentBalance), 0),
  };

  const retirementTotal = retirement.epf + retirement.ppf + retirement.nps;
  const stocksCurrentValue = stockPositions.reduce(
    (sum, position) => sum + (position.currentValue ?? 0),
    0
  );
  const stocksInvestedValue = stockPositions.reduce(
    (sum, position) => sum + position.investedValue,
    0
  );
  const goldCurrentValue = goldPositions.reduce(
    (sum, position) => sum + (position.currentValue ?? 0),
    0
  );
  const goldInvestedValue = goldPositions.reduce(
    (sum, position) => sum + position.investedValue,
    0
  );

  const totalNetWorth =
    emergency.totalReserve + normalMutualFundValue + stocksCurrentValue + goldCurrentValue + retirementTotal;
  const investmentValue = normalMutualFundValue + stocksCurrentValue + goldCurrentValue + retirementTotal;
  const totalGainLoss =
    normalMutualFundValue - normalMutualFundInvested +
    (stocksCurrentValue - stocksInvestedValue) +
    (goldCurrentValue - goldInvestedValue);
  const investmentReturnPct =
    normalMutualFundInvested + stocksInvestedValue + goldInvestedValue > 0
      ? (totalGainLoss / (normalMutualFundInvested + stocksInvestedValue + goldInvestedValue)) * 100
      : 0;

  return {
    summary: {
      totalNetWorth,
      investmentValue,
      emergencyReserve: emergency.totalReserve,
      totalGainLoss,
      investmentReturnPct,
      emergencyFundingPct: emergency.fundingPct,
      emergencyCoverageMonths: emergency.coverageMonths,
    },
    allocation: {
      emergencyReserve: emergency.totalReserve,
      mutualFunds: normalMutualFundValue,
      stocksEtf: stocksCurrentValue,
      gold: goldCurrentValue,
      epf: retirement.epf,
      ppf: retirement.ppf,
      nps: retirement.nps,
    },
    emergency,
    warnings: [
      ...holdings
        .filter((holding) => holding.currentValue === null)
        .map((holding) => `${holding.fundName}: NAV unavailable`),
      ...stockPositions
        .filter((position) => position.currentPrice === null)
        .map((position) => `${position.symbol}: current price unavailable`),
      ...goldPositions
        .filter((position) => position.currentValue === null)
        .map((position) => `${position.description}: gold price unavailable`),
    ],
  };
}
