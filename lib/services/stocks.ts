import { StockHoldingType } from "@prisma/client";
import { differenceInCalendarDays } from "date-fns";

import {
  calculateStockCurrentValue,
  calculateStockGainLoss,
  calculateStockGainPct,
  calculateStockInvestedValue,
} from "@/lib/calculations/stocks";
import { getStockQuoteProvider } from "@/lib/market-data/stocks";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/services/number";

export type StockPosition = {
  id: string;
  symbol: string;
  exchange: string;
  companyName: string;
  assetType: StockHoldingType;
  quantity: number;
  averageCost: number;
  investedValue: number;
  currentPrice: number | null;
  priceDate: Date | null;
  source: string | null;
  currentValue: number | null;
  gainLoss: number | null;
  gainPct: number | null;
  staleDays: number | null;
};

export async function getStockPositions(): Promise<StockPosition[]> {
  const holdings = await prisma.stockHolding.findMany({
    orderBy: [{ companyName: "asc" }],
  });

  const latestPrices = await Promise.all(
    holdings.map(async (holding) => {
      const latest = await prisma.marketPrice.findFirst({
        where: {
          symbol: holding.symbol,
          exchange: holding.exchange,
        },
        orderBy: [{ priceDate: "desc" }, { fetchedAt: "desc" }],
      });

      return {
        key: `${holding.symbol}_${holding.exchange}`,
        latest,
      };
    })
  );

  const latestMap = new Map(latestPrices.map((item) => [item.key, item.latest]));

  return holdings.map((holding) => {
    const key = `${holding.symbol}_${holding.exchange}`;
    const latest = latestMap.get(key) ?? null;

    const quantity = toNumber(holding.quantity);
    const averageCost = toNumber(holding.averageCost);
    const investedValue = calculateStockInvestedValue(quantity, averageCost);
    const currentPrice = latest ? toNumber(latest.price) : null;
    const currentValue = calculateStockCurrentValue(quantity, currentPrice);
    const gainLoss = calculateStockGainLoss(investedValue, currentValue);
    const gainPct = calculateStockGainPct(investedValue, gainLoss);
    const staleDays = latest ? differenceInCalendarDays(new Date(), latest.priceDate) : null;

    return {
      id: holding.id,
      symbol: holding.symbol,
      exchange: holding.exchange,
      companyName: holding.companyName,
      assetType: holding.assetType,
      quantity,
      averageCost,
      investedValue,
      currentPrice,
      priceDate: latest?.priceDate ?? null,
      source: latest?.source ?? null,
      currentValue,
      gainLoss,
      gainPct,
      staleDays,
    };
  });
}

export async function refreshStockPrices() {
  const holdings = await prisma.stockHolding.findMany({
    where: {
      quantity: { gt: 0 },
    },
  });

  const provider = getStockQuoteProvider();

  let updatedCount = 0;
  let skippedCount = 0;
  const skippedSymbols: string[] = [];
  const errors: string[] = [];

  for (const holding of holdings) {
    try {
      const quote = await provider.getQuote(holding.symbol, holding.exchange);

      if (!quote) {
        skippedCount += 1;
        skippedSymbols.push(`${holding.symbol} (${holding.exchange})`);
        continue;
      }

      await prisma.marketPrice.upsert({
        where: {
          symbol_exchange_priceDate: {
            symbol: quote.symbol,
            exchange: quote.exchange,
            priceDate: quote.priceDate,
          },
        },
        update: {
          price: quote.price,
          source: quote.source,
          fetchedAt: new Date(),
        },
        create: {
          symbol: quote.symbol,
          exchange: quote.exchange,
          price: quote.price,
          priceDate: quote.priceDate,
          source: quote.source,
          fetchedAt: new Date(),
        },
      });

      updatedCount += 1;
    } catch (error) {
      errors.push(`${holding.symbol} (${holding.exchange}): ${String(error)}`);
    }
  }

  return {
    updatedCount,
    skippedCount,
    skippedSymbols,
    errors,
  };
}
