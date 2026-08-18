import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateNavDatabase } from "@/lib/market-data/mutual-funds";
import { refreshStockPrices } from "@/lib/services/stocks";
import { refreshGoldPrice } from "@/lib/services/gold";
import { SETTINGS_KEYS, setSetting } from "@/lib/services/settings";

export async function POST(request: Request) {
  const statuses: Array<{ source: string; ok: boolean; message: string }> = [];
  const refreshedAt = new Date().toISOString();
  const source = new URL(request.url).searchParams.get("source");

  if (source === "stocks") {
    try {
      const stockResult = await refreshStockPrices();
      const skippedMessage = stockResult.skippedSymbols.length > 0
        ? `; no quote for ${stockResult.skippedSymbols.join(", ")}`
        : "";
      const errorMessage = stockResult.errors.length > 0
        ? `; errors: ${stockResult.errors.join(" | ")}`
        : "";

      statuses.push({
        source: "Stocks",
        ok: stockResult.errors.length === 0 && stockResult.updatedCount > 0,
        message: `${stockResult.updatedCount} updated, ${stockResult.skippedCount} skipped${skippedMessage}${errorMessage}`,
      });
    } catch (error) {
      statuses.push({
        source: "Stocks",
        ok: false,
        message: `Failed: ${String(error)}`,
      });
    }

    await setSetting(SETTINGS_KEYS.lastRefreshStocks, statuses[0]?.message ?? "Not run");
    await setSetting(SETTINGS_KEYS.lastRefreshAt, refreshedAt);

    return NextResponse.json({ refreshedAt, statuses });
  }

  try {
    const schemeCodes = (
      await prisma.asset.findMany({
        where: { assetType: "MUTUAL_FUND", active: true, schemeCode: { not: null } },
        select: { schemeCode: true },
      })
    )
      .map((asset) => asset.schemeCode)
      .filter((schemeCode): schemeCode is string => Boolean(schemeCode));

    const result = await updateNavDatabase(schemeCodes);

    statuses.push({
      source: "AMFI NAV",
      ok: result.errors.length === 0,
      message:
        result.errors.length > 0
          ? `${result.updatedCount} updated, ${result.errors.length} failed`
          : `${result.updatedCount} records updated`,
    });

    await setSetting(SETTINGS_KEYS.lastRefreshAmfi, statuses.at(-1)?.message ?? "Updated");
  } catch (error) {
    statuses.push({
      source: "AMFI NAV",
      ok: false,
      message: `Failed: ${String(error)}`,
    });
    await setSetting(SETTINGS_KEYS.lastRefreshAmfi, statuses.at(-1)?.message ?? "Failed");
  }

  try {
    const stockResult = await refreshStockPrices();
    statuses.push({
      source: "Stocks",
      ok: stockResult.errors.length === 0,
      message:
        stockResult.errors.length > 0
          ? `${stockResult.updatedCount} updated, ${stockResult.errors.length} failed`
          : `${stockResult.updatedCount} updated, ${stockResult.skippedCount} skipped`,
    });
  } catch (error) {
    statuses.push({
      source: "Stocks",
      ok: false,
      message: `Failed: ${String(error)}`,
    });
  }

  try {
    const goldResult = await refreshGoldPrice();
    statuses.push({
      source: "Gold",
      ok: goldResult.updated,
      message: goldResult.message,
    });
  } catch (error) {
    statuses.push({
      source: "Gold",
      ok: false,
      message: `Failed: ${String(error)}`,
    });
  }

  await setSetting(SETTINGS_KEYS.lastRefreshStocks, statuses.find((status) => status.source === "Stocks")?.message ?? "Not run");
  await setSetting(SETTINGS_KEYS.lastRefreshGold, statuses.find((status) => status.source === "Gold")?.message ?? "Not run");
  await setSetting(SETTINGS_KEYS.lastRefreshAt, refreshedAt);

  return NextResponse.json({
    refreshedAt,
    statuses,
  });
}
