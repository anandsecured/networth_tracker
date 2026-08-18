import { StockHoldingType } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { RefreshStockPricesButton } from "@/components/stocks/refresh-stock-prices-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getStockPositions } from "@/lib/services/stocks";
import { formatInr } from "@/lib/utils";
import { stockHoldingSchema } from "@/lib/validation/stocks";

function numberText(value: number, digits = 2) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

async function addStockHolding(formData: FormData) {
  "use server";

  const parsed = stockHoldingSchema.safeParse({
    symbol: String(formData.get("symbol") ?? "").trim().toUpperCase(),
    exchange: String(formData.get("exchange") ?? "NSE").trim().toUpperCase(),
    companyName: String(formData.get("companyName") ?? "").trim(),
    assetType: String(formData.get("assetType") ?? "STOCK").trim().toUpperCase(),
    quantity: Number(formData.get("quantity") ?? 0),
    averageCost: Number(formData.get("averageCost") ?? 0),
    notes: String(formData.get("notes") ?? "").trim() || undefined,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  await prisma.stockHolding.upsert({
    where: {
      symbol_exchange: {
        symbol: parsed.data.symbol,
        exchange: parsed.data.exchange,
      },
    },
    update: {
      companyName: parsed.data.companyName,
      assetType: parsed.data.assetType as StockHoldingType,
      quantity: parsed.data.quantity,
      averageCost: parsed.data.averageCost,
      notes: parsed.data.notes,
    },
    create: {
      symbol: parsed.data.symbol,
      exchange: parsed.data.exchange,
      companyName: parsed.data.companyName,
      assetType: parsed.data.assetType as StockHoldingType,
      quantity: parsed.data.quantity,
      averageCost: parsed.data.averageCost,
      notes: parsed.data.notes,
    },
  });

  revalidatePath("/stocks");
  revalidatePath("/dashboard");
}

export default async function StocksPage() {
  const positions = await getStockPositions();

  const investedTotal = positions.reduce((sum, position) => sum + position.investedValue, 0);
  const currentTotal = positions.reduce((sum, position) => sum + (position.currentValue ?? 0), 0);
  const gainTotal = currentTotal - investedTotal;
  const gainPct = investedTotal > 0 ? (gainTotal / investedTotal) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
          <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
            <span className="flex items-center justify-between">Add Stock / ETF Holding <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
          </summary>
          <form action={addStockHolding} className="space-y-3 px-4 pb-4">

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="companyName" className="mb-1 block text-sm text-emerald-950">Company / Fund Name</label>
              <input id="companyName" name="companyName" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="symbol" className="mb-1 block text-sm text-emerald-950">Symbol</label>
              <input id="symbol" name="symbol" required placeholder="RELIANCE" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="exchange" className="mb-1 block text-sm text-emerald-950">Exchange</label>
              <select id="exchange" name="exchange" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
                <option value="NSE">NSE</option>
                <option value="BSE">BSE</option>
              </select>
            </div>
            <div>
              <label htmlFor="assetType" className="mb-1 block text-sm text-emerald-950">Asset Type</label>
              <select id="assetType" name="assetType" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
                <option value="STOCK">STOCK</option>
                <option value="ETF">ETF</option>
              </select>
            </div>
            <div>
              <label htmlFor="quantity" className="mb-1 block text-sm text-emerald-950">Quantity</label>
              <input id="quantity" name="quantity" type="number" min="0" step="0.0001" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="averageCost" className="mb-1 block text-sm text-emerald-950">Average Cost</label>
              <input id="averageCost" name="averageCost" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="mb-1 block text-sm text-emerald-950">Notes</label>
            <textarea id="notes" name="notes" rows={2} className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
          </div>

            <Button type="submit">Save Holding</Button>
          </form>
        </details>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stocks / ETFs Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-emerald-950/90">
              <p>Invested Value: {formatInr(investedTotal)}</p>
              <p>Current Value: {formatInr(currentTotal)}</p>
              <p>Gain/Loss: {formatInr(gainTotal)}</p>
              <p>Gain %: {gainPct.toFixed(2)}%</p>
              <p className="text-xs text-emerald-900/75">
                Prices use delayed daily market data. Always check the price date.
              </p>
            </CardContent>
          </Card>
          <RefreshStockPricesButton />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Stock / ETF Holdings</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Company</th>
                <th className="py-2 pr-3">Symbol</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Quantity</th>
                <th className="py-2 pr-3">Average Cost</th>
                <th className="py-2 pr-3">Invested Value</th>
                <th className="py-2 pr-3">Current Price</th>
                <th className="py-2 pr-3">Current Value</th>
                <th className="py-2 pr-3">Gain/Loss</th>
                <th className="py-2">Gain %</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((position) => (
                <tr key={position.id} className="border-b border-emerald-900/8 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-emerald-950">{position.companyName}</p>
                    <p className="text-xs text-emerald-900/70">{position.exchange}</p>
                  </td>
                  <td className="py-3 pr-3">{position.symbol}</td>
                  <td className="py-3 pr-3">{position.assetType}</td>
                  <td className="py-3 pr-3">{numberText(position.quantity, 4)}</td>
                  <td className="py-3 pr-3">{formatInr(position.averageCost)}</td>
                  <td className="py-3 pr-3">{formatInr(position.investedValue)}</td>
                  <td className="py-3 pr-3">
                    {position.currentPrice === null ? (
                      <div>
                        <p className="text-red-700">Current price unavailable</p>
                        <p className="text-xs text-emerald-900/70">Run Refresh Market Data to fetch latest daily price.</p>
                      </div>
                    ) : (
                      <div>
                        <p>{formatInr(position.currentPrice)}</p>
                        <p className="text-xs text-emerald-900/70">
                          {position.priceDate ? `Price Date: ${position.priceDate.toLocaleDateString("en-IN")}` : "Price date unavailable"}
                        </p>
                        {position.staleDays !== null && position.staleDays > 2 ? (
                          <p className="text-xs text-amber-700">Last updated {position.staleDays} days ago</p>
                        ) : null}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-3">{position.currentValue === null ? "-" : formatInr(position.currentValue)}</td>
                  <td className="py-3 pr-3">{position.gainLoss === null ? "-" : formatInr(position.gainLoss)}</td>
                  <td className="py-3">{position.gainPct === null ? "-" : `${position.gainPct.toFixed(2)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
