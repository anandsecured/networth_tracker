import {
  calculateRetirementContribution,
  calculateRetirementGainLoss,
  calculateRetirementGainPct,
} from "@/lib/calculations/retirement";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/services/number";

export type RetirementPosition = {
  id: string;
  name: string;
  type: string;
  currentBalance: number;
  monthlyContribution: number | null;
  annualContribution: number | null;
  lastUpdated: Date;
  contributedAmount: number;
  gainLoss: number;
  gainPct: number | null;
};

export async function getRetirementAccounts(): Promise<RetirementPosition[]> {
  const accounts = await prisma.retirementAccount.findMany({
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  return accounts.map((account) => {
    const currentBalance = toNumber(account.currentBalance);
    const monthlyContribution = account.monthlyContribution
      ? toNumber(account.monthlyContribution)
      : null;

    const monthsElapsed = Math.max(
      0,
      Math.floor(
        (new Date().getTime() - account.lastUpdated.getTime()) /
          (1000 * 60 * 60 * 24 * 30)
      )
    );

    const contributedAmount = calculateRetirementContribution(
      currentBalance,
      monthlyContribution,
      monthsElapsed
    );
    const gainLoss = calculateRetirementGainLoss(currentBalance, contributedAmount);
    const gainPct = calculateRetirementGainPct(contributedAmount, gainLoss);

    return {
      id: account.id,
      name: account.name,
      type: account.type,
      currentBalance,
      monthlyContribution,
      annualContribution: account.annualContribution
        ? toNumber(account.annualContribution)
        : null,
      lastUpdated: account.lastUpdated,
      contributedAmount,
      gainLoss,
      gainPct,
    };
  });
}
