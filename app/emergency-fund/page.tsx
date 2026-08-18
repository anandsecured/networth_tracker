import { EmergencyFundAccountType } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { EmergencyAccountForm } from "@/components/emergency-fund/account-form";
import { EmergencySettingsForm } from "@/components/emergency-fund/settings-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getEmergencyFundSummary } from "@/lib/services/emergency-fund";
import { SETTINGS_KEYS, setSetting } from "@/lib/services/settings";
import { formatInr } from "@/lib/utils";

async function addEmergencyAccount(formData: FormData) {
  "use server";

  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "BANK") as EmergencyFundAccountType;
  const currentBalance = Number(formData.get("currentBalance") ?? 0);
  const targetAmountRaw = formData.get("targetAmount");
  const targetAmount = targetAmountRaw ? Number(targetAmountRaw) : null;

  if (!name || !Number.isFinite(currentBalance) || currentBalance < 0) {
    throw new Error("Valid account name and balance are required.");
  }

  await prisma.emergencyFundAccount.create({
    data: {
      name,
      type,
      currentBalance,
      targetAmount: targetAmount !== null && Number.isFinite(targetAmount) ? targetAmount : null,
      active: true,
    },
  });

  revalidatePath("/emergency-fund");
  revalidatePath("/dashboard");
}

async function saveEmergencySettings(formData: FormData) {
  "use server";

  const targetReserve = Number(formData.get("targetReserve") ?? 0);
  const expenses = Number(formData.get("essentialMonthlyExpenses") ?? 0);

  if (Number.isFinite(targetReserve) && targetReserve >= 0) {
    await setSetting(SETTINGS_KEYS.emergencyTarget, String(targetReserve));
  }

  if (Number.isFinite(expenses) && expenses >= 0) {
    await setSetting(SETTINGS_KEYS.essentialMonthlyExpenses, String(expenses));
  }

  revalidatePath("/emergency-fund");
  revalidatePath("/dashboard");
}

export default async function EmergencyFundPage() {
  const summary = await getEmergencyFundSummary();

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <EmergencyAccountForm action={addEmergencyAccount} />
        <EmergencySettingsForm
          action={saveEmergencySettings}
          defaultTarget={summary.targetReserve}
          defaultExpenses={summary.essentialMonthlyExpenses}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Immediate Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-emerald-950">{formatInr(summary.immediateCash)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invesco Arbitrage / Near-Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-emerald-950">{formatInr(summary.nearCashValue)}</p>
            <p className="mt-1 text-xs text-emerald-900/75">MF near-cash: {formatInr(summary.nearCashFromMutualFunds)}</p>
            <p className="text-xs text-emerald-900/75">Separate arbitrage accounts: {formatInr(summary.nearCashFromAccounts)}</p>
            <p className="text-xs text-emerald-900/75">Near-Cash is not a guaranteed cash balance.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Emergency Reserve</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-2xl font-semibold text-emerald-950">{formatInr(summary.totalReserve)}</p>
            <p className="text-xs text-emerald-900/80">Target: {formatInr(summary.targetReserve)}</p>
            <p className="text-xs text-emerald-900/80">Funding: {summary.fundingPct.toFixed(1)}%</p>
            <p className="text-xs text-emerald-900/80">Coverage: {summary.coverageMonths.toFixed(1)} months</p>
          </CardContent>
        </Card>
      </div>

      {summary.missingNavFunds.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>NAV Warnings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-red-700">
            {summary.missingNavFunds.map((fund) => (
              <p key={fund}>{fund}: Current NAV unavailable</p>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Emergency Accounts</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Current Balance</th>
                <th className="py-2 pr-3">Target Amount</th>
                <th className="py-2">Active</th>
              </tr>
            </thead>
            <tbody>
              {summary.accounts.map((account) => (
                <tr key={account.id} className="border-b border-emerald-900/8">
                  <td className="py-3 pr-3 text-emerald-950">{account.name}</td>
                  <td className="py-3 pr-3">{account.type}</td>
                  <td className="py-3 pr-3">{formatInr(Number(account.currentBalance))}</td>
                  <td className="py-3 pr-3">{account.targetAmount ? formatInr(Number(account.targetAmount)) : "-"}</td>
                  <td className="py-3">{account.active ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Near-Cash Mutual Funds</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-emerald-900/10 text-left text-emerald-900/75">
                <th className="py-2 pr-3">Fund</th>
                <th className="py-2 pr-3">Current Units</th>
                <th className="py-2 pr-3">Latest NAV</th>
                <th className="py-2 pr-3">Current Value</th>
                <th className="py-2">NAV Date</th>
              </tr>
            </thead>
            <tbody>
              {summary.invescoLikeFunds.map((holding) => (
                <tr key={holding.assetId} className="border-b border-emerald-900/8">
                  <td className="py-3 pr-3 text-emerald-950">{holding.fundName}</td>
                  <td className="py-3 pr-3">{holding.currentUnits.toFixed(4)}</td>
                  <td className="py-3 pr-3">
                    {holding.latestNav === null ? "Unavailable" : formatInr(holding.latestNav)}
                  </td>
                  <td className="py-3 pr-3">{holding.currentValue === null ? "-" : formatInr(holding.currentValue)}</td>
                  <td className="py-3">{holding.navDate ? holding.navDate.toLocaleDateString("en-IN") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
