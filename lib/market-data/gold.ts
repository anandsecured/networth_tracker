export type GoldPriceQuote = {
  pricePerGram24K: number;
  priceDate: Date;
  source: string;
};

export interface GoldPriceProvider {
  getLatestPrice(): Promise<GoldPriceQuote | null>;
}

export class NoopGoldPriceProvider implements GoldPriceProvider {
  async getLatestPrice() {
    return null;
  }
}

export function getGoldPriceProvider(): GoldPriceProvider {
  const configured = (process.env.GOLD_PRICE_PROVIDER ?? "NONE").toUpperCase();

  if (configured === "NONE") {
    return new NoopGoldPriceProvider();
  }

  return new NoopGoldPriceProvider();
}
