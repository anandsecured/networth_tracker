import { AssetCategory, AssetType, MutualFundTransactionType } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { RefreshMarketDataButton } from "@/components/mutual-funds/refresh-market-data";
import { MutualFundTransactionForm } from "@/components/mutual-funds/transaction-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getMutualFundHoldings } from "@/lib/services/mutual-funds";
import { formatInr } from "@/lib/utils";
import { mutualFundTransactionSchema } from "@/lib/validation/mutual-fund";

function numberText(value: number, digits = 2) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

async function createMutualFundTransaction(formData: FormData) {
  "use server";

  const assetIdRaw = String(formData.get("assetId") ?? "").trim();
  const schemeCode = String(formData.get("schemeCode") ?? "").trim();
  const fundName = String(formData.get("fundName") ?? "").trim();
  const isin = String(formData.get("isin") ?? "").trim() || null;

  let resolvedAssetId = assetIdRaw;

  if (!resolvedAssetId) {
    if (!schemeCode || !fundName) {
      throw new Error("Please select a fund from search results so scheme code is available.");
    }

    const emergencyInvesco =
      schemeCode === "120401" || /invesco india arbitrage fund/i.test(fundName);

    const asset = await prisma.asset.upsert({
      where: {
        assetType_schemeCode: {
          assetType: AssetType.MUTUAL_FUND,
          schemeCode,
        },
      },
      update: {
        name: fundName,
        isin,
        active: true,
      },
      create: {
        name: fundName,
        assetType: AssetType.MUTUAL_FUND,
        category: emergencyInvesco ? AssetCategory.EMERGENCY_RESERVE : AssetCategory.INVESTMENT,
        schemeCode,
        isin,
        currency: "INR",
        active: true,
      },
    });

    resolvedAssetId = asset.id;
  }

  const parsed = mutualFundTransactionSchema.safeParse({
    date: formData.get("date"),
    assetId: resolvedAssetId,
    transactionType: formData.get("transactionType"),
    platform: formData.get("platform"),
    amount: Number(formData.get("amount")),
    units: Number(formData.get("units")),
    nav: formData.get("nav") ? Number(formData.get("nav")) : null,
    notes: (formData.get("notes") as string) || undefined,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  await prisma.mutualFundTransaction.create({
    data: {
      date: parsed.data.date,
      assetId: parsed.data.assetId,
      transactionType: parsed.data.transactionType as MutualFundTransactionType,
      platform: parsed.data.platform,
      amount: parsed.data.amount,
      units: parsed.data.units,
      nav: parsed.data.nav,
      notes: parsed.data.notes,
      importedFrom: "manual-entry",
    },
  });

  revalidatePath("/mutual-funds");
  revalidatePath("/dashboard");
  revalidatePath("/emergency-fund");
}

export default async function MutualFundsPage() {
  const [funds, holdings, txns] = await Promise.all([
    prisma.asset.findMany({
      where: { assetType: AssetType.MUTUAL_FUND, active: true, schemeCode: { not: null } },
      select: { id: true, name: true, schemeCode: true, isin: true },
      orderBy: { name: "asc" },
    }),
    getMutualFundHoldings(),
    prisma.mutualFundTransaction.findMany({
      where: { asset: { category: AssetCategory.INVESTMENT } },
      include: { asset: { select: { name: true, schemeCode: true } } },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 25,
    }),
  ]);

  const investmentHoldings = holdings.filter((holding) => holding.category === AssetCategory.INVESTMENT);
  const investedTotal = investmentHoldings.reduce((sum, holding) => sum + holding.investedCapital, 0);
  const currentTotal = investmentHoldings.reduce((sum, holding) => sum + (holding.currentValue ?? 0), 0);
  const gainTotal = investmentHoldings.reduce((sum, holding) => sum + (holding.gainLoss ?? 0), 0);
  const returnPct = investedTotal > 0 ? (gainTotal / investedTotal) * 100 : 0;
  const valuedHoldings = investmentHoldings.filter((holding) => holding.currentValue !== null).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <MutualFundTransactionForm funds={funds.map((fund) => ({ ...fund, schemeCode: fund.schemeCode ?? "" }))} action={createMutualFundTransaction} />
        <div className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Investment Mutual Funds</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 lg:grid-cols-2">
              <div>
                <p className="text-xs text-emerald-900/70">Invested</p>
                <p className="font-semibold text-emerald-950">{formatInr(investedTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-900/70">Current Value</p>
                <p className="font-semibold text-emerald-950">{formatInr(currentTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-900/70">Gain / Loss</p>
                <p className={`font-semibold ${gainTotal >= 0 ? "text-emerald-700" : "text-red-700"}`}>{formatInr(gainTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-900/70">Return</p>
                <p className={`font-semibold ${returnPct >= 0 ? "text-emerald-700" : "text-red-700"}`}>{returnPct.toFixed(2)}%</p>
                <p className="text-[11px] text-emerald-900/60">{valuedHoldings}/{investmentHoldings.length} holdings valued</p>
              </div>
            </CardContent>
          </Card>
          <RefreshMarketDataButton />
        </div>
      </div>

      {funds.length === 0 ? (
        <Card>
          <CardContent className="pt-5 text-sm text-emerald-900/85">
            <p>No fund master records found in your local database yet.</p>
            <p className="mt-1">Use Fund Search to pull funds from AMFI and select one before adding your first transaction.</p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Investment Mutual Fund Holdings</CardTitle>
          <p className="text-sm text-emerald-900/70">
            Emergency-reserve mutual funds, including Invesco Arbitrage, are tracked under Emergency Fund.
          </p>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Fund</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Units</th>
                <th className="py-2 pr-3">Avg Cost</th>
                <th className="py-2 pr-3">Invested</th>
                <th className="py-2 pr-3">Current NAV</th>
                <th className="py-2 pr-3">NAV Date</th>
                <th className="py-2 pr-3">Current Value</th>
                <th className="py-2 pr-3">Gain/Loss</th>
                <th className="py-2">Return %</th>
              </tr>
            </thead>
            <tbody>
              {investmentHoldings.map((holding) => (
                <tr key={holding.assetId} className="border-b border-emerald-900/8 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-emerald-950">{holding.fundName}</p>
                    <p className="text-xs text-emerald-900/70">Scheme code: {holding.schemeCode}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs font-semibold text-emerald-900">
                    {holding.category === "EMERGENCY_RESERVE" ? "Near-Cash / Emergency" : "Investment"}
                  </td>
                  <td className="py-3 pr-3">{numberText(holding.currentUnits, 4)}</td>
                  <td className="py-3 pr-3">{formatInr(holding.averageCost)}</td>
                  <td className="py-3 pr-3">{formatInr(holding.investedCapital)}</td>
                  <td className="py-3 pr-3">
                    {holding.latestNav === null ? (
                      <div>
                        <p className="text-red-700">Current NAV unavailable</p>
                      </div>
                    ) : (
                      <p>{formatInr(holding.latestNav)}</p>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-xs text-emerald-900/70">
                    {holding.navDate
                      ? holding.navDate.toLocaleDateString("en-IN")
                      : holding.navMessage}
                  </td>
                  <td className="py-3 pr-3">{holding.currentValue === null ? "-" : formatInr(holding.currentValue)}</td>
                  <td className="py-3 pr-3">{holding.gainLoss === null ? "-" : formatInr(holding.gainLoss)}</td>
                  <td className="py-3">{holding.returnPct === null ? "-" : `${holding.returnPct.toFixed(2)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Investment Mutual Fund Transactions</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Fund</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Platform</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Units</th>
                <th className="py-2 pr-3">NAV</th>
                <th className="py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((txn) => (
                <tr key={txn.id} className="border-b border-emerald-900/8">
                  <td className="py-3 pr-3">{txn.date.toLocaleDateString("en-IN")}</td>
                  <td className="py-3 pr-3">{txn.asset.name}</td>
                  <td className="py-3 pr-3">{txn.transactionType}</td>
                  <td className="py-3 pr-3">{txn.platform}</td>
                  <td className="py-3 pr-3">{formatInr(Number(txn.amount))}</td>
                  <td className="py-3 pr-3">{numberText(Number(txn.units), 4)}</td>
                  <td className="py-3 pr-3">{txn.nav ? formatInr(Number(txn.nav)) : "-"}</td>
                  <td className="py-3">{txn.notes ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
