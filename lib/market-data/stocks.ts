export type StockQuote = {
  symbol: string;
  exchange: string;
  price: number;
  priceDate: Date;
  source: string;
};

export interface StockQuoteProvider {
  getQuote(symbol: string, exchange: string): Promise<StockQuote | null>;
}

function getYahooSymbolVariants(symbol: string, exchange: string) {
  const cleaned = symbol.trim().toUpperCase().replace(/\s+/g, "");
  const suffix = exchange.toUpperCase() === "BSE" ? ".BO" : ".NS";

  return [`${cleaned}${suffix}`, cleaned];
}

type YahooChartResponse = {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
  };
};

function getLatestCloseFromYahoo(payload: YahooChartResponse) {
  const result = payload.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];

  if (!timestamps.length || !closes.length) {
    return null;
  }

  for (let i = Math.min(timestamps.length, closes.length) - 1; i >= 0; i -= 1) {
    const close = closes[i];

    if (typeof close === "number" && Number.isFinite(close)) {
      return {
        close,
        priceDate: new Date(timestamps[i] * 1000),
      };
    }
  }

  return null;
}

export class YahooDailyPriceProvider implements StockQuoteProvider {
  async getQuote(symbol: string, exchange: string) {
    const variants = getYahooSymbolVariants(symbol, exchange);

    for (const yahooSymbol of variants) {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
        yahooSymbol
      )}?interval=1d&range=1mo`;

      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        continue;
      }

      const payload = (await response.json()) as YahooChartResponse;
      const latest = getLatestCloseFromYahoo(payload);

      if (!latest) {
        continue;
      }

      return {
        symbol: symbol.toUpperCase(),
        exchange: exchange.toUpperCase(),
        price: latest.close,
        priceDate: latest.priceDate,
        source: "YAHOO_DAILY",
      };
    }

    return null;
  }
}

export class PlaceholderDailyPriceProvider implements StockQuoteProvider {
  async getQuote(symbol: string, exchange: string) {
    void symbol;
    void exchange;
    return null;
  }
}

export function getStockQuoteProvider(): StockQuoteProvider {
  const configured = (process.env.STOCK_QUOTE_PROVIDER ?? "YAHOO").toUpperCase();

  if (configured === "NONE") {
    return new PlaceholderDailyPriceProvider();
  }

  return new YahooDailyPriceProvider();
}
