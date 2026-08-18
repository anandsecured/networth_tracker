import { AssetCategory, AssetType, MutualFundTransactionType } from "@prisma/client";

import type { MutualFundTransactionInput } from "@/lib/calculations/mutual-funds";
import { prisma } from "@/lib/prisma";
import { calculateCurrentUnits } from "@/lib/calculations/mutual-funds";
import { toNumber } from "@/lib/services/number";

export type MutualFundHolding = {
  assetId: string;
  fundName: string;
  schemeCode: string;
  category: AssetCategory;
  currentUnits: number;
  averageCost: number;
  investedCapital: number;
  latestNav: number | null;
  navDate: Date | null;
  currentValue: number | null;
  gainLoss: number | null;
  returnPct: number | null;
  navMessage: string;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function buildHolding(params: {
  assetId: string;
  fundName: string;
  schemeCode: string;
  category: AssetCategory;
  transactions: Array<{
    transactionType: MutualFundTransactionType;
    units: unknown;
    amount: unknown;
  }>;
  latestNav: { nav: unknown; navDate: Date } | null;
}): MutualFundHolding {
  const txns: MutualFundTransactionInput[] = params.transactions.map((txn) => ({
    type: txn.transactionType === "SELL" ? "SELL" : "BUY",
    units: toNumber(txn.units),
    amount: toNumber(txn.amount),
  }));

  const currentUnits = calculateCurrentUnits(txns);

  const investedCapital = txns.reduce((sum, txn) => {
    if (txn.type === "BUY") {
      return sum + txn.amount;
    }

    return sum - txn.amount;
  }, 0);

  const averageCost = currentUnits > 0 ? investedCapital / currentUnits : 0;
  const latestNavValue = params.latestNav ? toNumber(params.latestNav.nav) : null;
  const currentValue = latestNavValue === null ? null : currentUnits * latestNavValue;
  const gainLoss = currentValue === null ? null : currentValue - investedCapital;
  const returnPct = gainLoss === null || investedCapital <= 0 ? null : (gainLoss / investedCapital) * 100;

  return {
    assetId: params.assetId,
    fundName: params.fundName,
    schemeCode: params.schemeCode,
    category: params.category,
    currentUnits,
    averageCost,
    investedCapital,
    latestNav: latestNavValue,
    navDate: params.latestNav?.navDate ?? null,
    currentValue,
    gainLoss,
    returnPct,
    navMessage: params.latestNav
      ? `NAV date ${formatDate(params.latestNav.navDate)}`
      : "Current NAV unavailable. Market data refresh required.",
  };
}

export async function getMutualFundHoldings() {
  const assets = await prisma.asset.findMany({
    where: {
      assetType: AssetType.MUTUAL_FUND,
      active: true,
      schemeCode: { not: null },
    },
    include: {
      mutualFundTransactions: {
        orderBy: { date: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const schemeCodes = assets
    .map((asset) => asset.schemeCode)
    .filter((schemeCode): schemeCode is string => Boolean(schemeCode));

  const navRows = await prisma.navPrice.findMany({
    where: { schemeCode: { in: schemeCodes } },
    orderBy: [{ schemeCode: "asc" }, { navDate: "desc" }],
  });

  const latestByScheme = new Map<string, (typeof navRows)[number]>();

  for (const row of navRows) {
    if (!latestByScheme.has(row.schemeCode)) {
      latestByScheme.set(row.schemeCode, row);
    }
  }

  return assets.map((asset) =>
    buildHolding({
      assetId: asset.id,
      fundName: asset.name,
      schemeCode: asset.schemeCode ?? "",
      category: asset.category,
      transactions: asset.mutualFundTransactions,
      latestNav: asset.schemeCode ? latestByScheme.get(asset.schemeCode) ?? null : null,
    })
  );
}

export async function searchFunds(query: string, mode: "name" | "schemeCode" = "name") {
  const trimmed = query.trim();

  if (!trimmed) {
    return [];
  }

  return prisma.asset.findMany({
    where: {
      assetType: AssetType.MUTUAL_FUND,
      ...(mode === "schemeCode"
        ? { schemeCode: { contains: trimmed } }
        : { name: { contains: trimmed } }),
    },
    select: {
      id: true,
      name: true,
      schemeCode: true,
      isin: true,
    },
    take: 20,
    orderBy: { name: "asc" },
  });
}
