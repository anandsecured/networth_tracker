import {
  calculateGoldCurrentValue,
  calculateGoldGainLoss,
  calculateGoldGainPct,
  calculatePureGoldEquivalent,
} from "@/lib/calculations/gold";
import { getGoldPriceProvider } from "@/lib/market-data/gold";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/services/number";

export type GoldPosition = {
  id: string;
  description: string;
  form: string;
  grams: number;
  purity: number;
  pureGoldEquivalent: number;
  investedValue: number;
  makingCharge: number | null;
  purchaseDate: Date;
  currentPricePerGram24K: number | null;
  priceDate: Date | null;
  currentValue: number | null;
  gainLoss: number | null;
  gainPct: number | null;
};

export async function getLatestGoldPrice() {
  const latest = await prisma.goldPrice.findFirst({
    orderBy: [{ priceDate: "desc" }, { fetchedAt: "desc" }],
  });

  if (!latest) {
    return null;
  }

  return {
    pricePerGram24K: toNumber(latest.pricePerGram24K),
    priceDate: latest.priceDate,
    source: latest.source,
  };
}

export async function getGoldPositions(): Promise<GoldPosition[]> {
  const holdings = await prisma.goldHolding.findMany({
    orderBy: [{ purchaseDate: "desc" }],
  });

  const latestPrice = await getLatestGoldPrice();

  return holdings.map((holding) => {
    const grams = toNumber(holding.grams);
    const purity = toNumber(holding.purity);
    const pureGoldEquivalent = calculatePureGoldEquivalent(grams, purity);
    const investedValue = toNumber(holding.purchasePrice);
    const currentValue = calculateGoldCurrentValue(
      pureGoldEquivalent,
      latestPrice?.pricePerGram24K ?? null
    );
    const gainLoss = calculateGoldGainLoss(investedValue, currentValue);
    const gainPct = calculateGoldGainPct(investedValue, gainLoss);

    return {
      id: holding.id,
      description: holding.description,
      form: holding.form,
      grams,
      purity,
      pureGoldEquivalent,
      investedValue,
      makingCharge: holding.makingCharge === null ? null : toNumber(holding.makingCharge),
      purchaseDate: holding.purchaseDate,
      currentPricePerGram24K: latestPrice?.pricePerGram24K ?? null,
      priceDate: latestPrice?.priceDate ?? null,
      currentValue,
      gainLoss,
      gainPct,
    };
  });
}

export async function refreshGoldPrice() {
  const provider = getGoldPriceProvider();
  const quote = await provider.getLatestPrice();

  if (!quote) {
    return {
      updated: false,
      message: "No provider configured. Add gold price manually.",
    };
  }

  await prisma.goldPrice.upsert({
    where: {
      priceDate: quote.priceDate,
    },
    update: {
      pricePerGram24K: quote.pricePerGram24K,
      source: quote.source,
      fetchedAt: new Date(),
    },
    create: {
      pricePerGram24K: quote.pricePerGram24K,
      priceDate: quote.priceDate,
      source: quote.source,
      fetchedAt: new Date(),
    },
  });

  return {
    updated: true,
    message: `Gold price updated (${quote.source})`,
  };
}
