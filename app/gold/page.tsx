import { revalidatePath } from "next/cache";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getGoldPositions, getLatestGoldPrice } from "@/lib/services/gold";
import { formatInr } from "@/lib/utils";
import { goldHoldingSchema, goldPriceSchema } from "@/lib/validation/gold";

function numberText(value: number, digits = 2) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

async function addGoldHolding(formData: FormData) {
  "use server";

  const parsed = goldHoldingSchema.safeParse({
    description: String(formData.get("description") ?? "").trim(),
    form: String(formData.get("form") ?? "COIN").trim().toUpperCase(),
    grams: Number(formData.get("grams") ?? 0),
    purity: Number(formData.get("purity") ?? 0),
    purchasePrice: Number(formData.get("purchasePrice") ?? 0),
    purchaseDate: formData.get("purchaseDate"),
    makingCharge: formData.get("makingCharge")
      ? Number(formData.get("makingCharge"))
      : null,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  await prisma.goldHolding.create({
    data: {
      description: parsed.data.description,
      form: parsed.data.form,
      grams: parsed.data.grams,
      purity: parsed.data.purity,
      purchasePrice: parsed.data.purchasePrice,
      purchaseDate: parsed.data.purchaseDate,
      makingCharge: parsed.data.makingCharge,
    },
  });

  revalidatePath("/gold");
  revalidatePath("/dashboard");
}

async function addGoldPrice(formData: FormData) {
  "use server";

  const parsed = goldPriceSchema.safeParse({
    pricePerGram24K: Number(formData.get("pricePerGram24K") ?? 0),
    priceDate: formData.get("priceDate"),
    source: String(formData.get("source") ?? "MANUAL").trim(),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  await prisma.goldPrice.upsert({
    where: {
      priceDate: parsed.data.priceDate,
    },
    update: {
      pricePerGram24K: parsed.data.pricePerGram24K,
      source: parsed.data.source,
      fetchedAt: new Date(),
    },
    create: {
      pricePerGram24K: parsed.data.pricePerGram24K,
      priceDate: parsed.data.priceDate,
      source: parsed.data.source,
      fetchedAt: new Date(),
    },
  });

  revalidatePath("/gold");
  revalidatePath("/dashboard");
}

export default async function GoldPage() {
  const [positions, latestPrice] = await Promise.all([getGoldPositions(), getLatestGoldPrice()]);

  const investedTotal = positions.reduce((sum, position) => sum + position.investedValue, 0);
  const currentTotal = positions.reduce((sum, position) => sum + (position.currentValue ?? 0), 0);
  const gainTotal = currentTotal - investedTotal;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
          <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
            <span className="flex items-center justify-between">Add Gold Holding <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
          </summary>
          <form action={addGoldHolding} className="space-y-3 px-4 pb-4">

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="description" className="mb-1 block text-sm text-emerald-950">Description</label>
              <input id="description" name="description" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="form" className="mb-1 block text-sm text-emerald-950">Form</label>
              <select id="form" name="form" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
                <option value="COIN">COIN</option>
                <option value="BAR">BAR</option>
                <option value="JEWELLERY">JEWELLERY</option>
              </select>
            </div>
            <div>
              <label htmlFor="grams" className="mb-1 block text-sm text-emerald-950">Weight (grams)</label>
              <input id="grams" name="grams" type="number" min="0" step="0.0001" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="purity" className="mb-1 block text-sm text-emerald-950">Purity (0 to 1)</label>
              <input id="purity" name="purity" type="number" min="0" max="1" step="0.0001" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="purchasePrice" className="mb-1 block text-sm text-emerald-950">Purchase Price</label>
              <input id="purchasePrice" name="purchasePrice" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="purchaseDate" className="mb-1 block text-sm text-emerald-950">Purchase Date</label>
              <input id="purchaseDate" name="purchaseDate" type="date" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="makingCharge" className="mb-1 block text-sm text-emerald-950">Making Charge (optional, non-recoverable in valuation)</label>
              <input id="makingCharge" name="makingCharge" type="number" min="0" step="0.01" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
          </div>

            <Button type="submit">Save Gold Holding</Button>
          </form>
        </details>

        <div className="space-y-4">
          <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
            <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
              <span className="flex items-center justify-between">Set Gold Price (24K) <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
            </summary>
            <form action={addGoldPrice} className="space-y-3 px-4 pb-4">

            <div>
              <label htmlFor="pricePerGram24K" className="mb-1 block text-sm text-emerald-950">Price per gram (24K)</label>
              <input id="pricePerGram24K" name="pricePerGram24K" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>

            <div>
              <label htmlFor="priceDate" className="mb-1 block text-sm text-emerald-950">Price Date</label>
              <input id="priceDate" name="priceDate" type="date" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>

            <div>
              <label htmlFor="source" className="mb-1 block text-sm text-emerald-950">Source</label>
              <input id="source" name="source" defaultValue="MANUAL" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>

              <Button type="submit">Save Gold Price</Button>
            </form>
          </details>

          <Card>
            <CardHeader>
              <CardTitle>Gold Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-emerald-950/90">
              <p>Invested Value: {formatInr(investedTotal)}</p>
              <p>Current Value: {formatInr(currentTotal)}</p>
              <p>Gain/Loss: {formatInr(gainTotal)}</p>
              <p>
                Latest 24K Price:{" "}
                {latestPrice ? formatInr(latestPrice.pricePerGram24K) : "Unavailable"}
              </p>
              <p className="text-xs text-emerald-900/75">
                Price Date: {latestPrice ? latestPrice.priceDate.toLocaleDateString("en-IN") : "-"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gold Holdings Valuation</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Description</th>
                <th className="py-2 pr-3">Form</th>
                <th className="py-2 pr-3">Grams</th>
                <th className="py-2 pr-3">Purity</th>
                <th className="py-2 pr-3">Pure Gold Eq.</th>
                <th className="py-2 pr-3">Invested</th>
                <th className="py-2 pr-3">Current Value</th>
                <th className="py-2 pr-3">Gain/Loss</th>
                <th className="py-2">Gain %</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((position) => (
                <tr key={position.id} className="border-b border-emerald-900/8">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-emerald-950">{position.description}</p>
                    <p className="text-xs text-emerald-900/70">Purchased: {position.purchaseDate.toLocaleDateString("en-IN")}</p>
                  </td>
                  <td className="py-3 pr-3">{position.form}</td>
                  <td className="py-3 pr-3">{numberText(position.grams, 4)}</td>
                  <td className="py-3 pr-3">{numberText(position.purity, 4)}</td>
                  <td className="py-3 pr-3">{numberText(position.pureGoldEquivalent, 4)}</td>
                  <td className="py-3 pr-3">{formatInr(position.investedValue)}</td>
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
