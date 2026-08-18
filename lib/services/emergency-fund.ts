import { AssetCategory, EmergencyFundAccountType } from "@prisma/client";

import { getMutualFundHoldings } from "@/lib/services/mutual-funds";
import { toNumber } from "@/lib/services/number";
import { SETTINGS_KEYS, getNumericSetting } from "@/lib/services/settings";
import { prisma } from "@/lib/prisma";

export async function getEmergencyFundSummary() {
  const accounts = await prisma.emergencyFundAccount.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  const holdings = await getMutualFundHoldings();

  const invescoLikeFunds = holdings.filter(
    (holding) => holding.category === AssetCategory.EMERGENCY_RESERVE
  );

  const immediateCash = accounts
    .filter(
      (account) =>
        account.type === EmergencyFundAccountType.BANK ||
        account.type === EmergencyFundAccountType.SAVINGS
    )
    .reduce((sum, account) => sum + toNumber(account.currentBalance), 0);

  const nearCashFromMutualFunds = invescoLikeFunds.reduce(
    (sum, holding) => sum + (holding.currentValue ?? 0),
    0
  );

  const nearCashFromAccounts = accounts
    .filter((account) => {
      if (account.type !== EmergencyFundAccountType.ARBITRAGE_FUND) {
        return false;
      }

      const accountName = account.name.trim().toLowerCase();
      const mirrorsMutualFund = invescoLikeFunds.some((holding) => {
        const fundName = holding.fundName.trim().toLowerCase();
        return accountName.length > 0 && fundName.includes(accountName);
      });

      return !mirrorsMutualFund;
    })
    .reduce((sum, account) => sum + toNumber(account.currentBalance), 0);

  const nearCashValue = nearCashFromMutualFunds + nearCashFromAccounts;

  const missingNavFunds = invescoLikeFunds
    .filter((holding) => holding.currentValue === null)
    .map((holding) => holding.fundName);

  const targetSetting = await getNumericSetting(SETTINGS_KEYS.emergencyTarget, 0);
  const expensesSetting = await getNumericSetting(
    SETTINGS_KEYS.essentialMonthlyExpenses,
    0
  );

  const targetFromAccounts = accounts.reduce((max, account) => {
    const value = toNumber(account.targetAmount);
    return value > max ? value : max;
  }, 0);

  const targetReserve = targetSetting > 0 ? targetSetting : targetFromAccounts;
  const totalReserve = immediateCash + nearCashValue;
  const fundingPct = targetReserve > 0 ? (totalReserve / targetReserve) * 100 : 0;
  const coverageMonths = expensesSetting > 0 ? totalReserve / expensesSetting : 0;

  return {
    accounts,
    invescoLikeFunds,
    immediateCash,
    nearCashFromMutualFunds,
    nearCashFromAccounts,
    nearCashValue,
    totalReserve,
    targetReserve,
    essentialMonthlyExpenses: expensesSetting,
    fundingPct,
    coverageMonths,
    missingNavFunds,
  };
}
