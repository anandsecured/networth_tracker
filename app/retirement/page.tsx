import { RetirementAccountType } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getRetirementAccounts } from "@/lib/services/retirement";
import { formatInr } from "@/lib/utils";
import { retirementAccountSchema } from "@/lib/validation/retirement";

function numberText(value: number | null, digits = 2) {
  if (value === null) return "-";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

async function addRetirementAccount(formData: FormData) {
  "use server";

  const parsed = retirementAccountSchema.safeParse({
    name: String(formData.get("name") ?? "").trim(),
    type: String(formData.get("type") ?? "EPF").trim().toUpperCase(),
    currentBalance: Number(formData.get("currentBalance") ?? 0),
    monthlyContribution: formData.get("monthlyContribution")
      ? Number(formData.get("monthlyContribution"))
      : null,
    annualContribution: formData.get("annualContribution")
      ? Number(formData.get("annualContribution"))
      : null,
    lastUpdated: formData.get("lastUpdated"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  await prisma.retirementAccount.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      currentBalance: parsed.data.currentBalance,
      monthlyContribution: parsed.data.monthlyContribution,
      annualContribution: parsed.data.annualContribution,
      lastUpdated: parsed.data.lastUpdated,
    },
  });

  revalidatePath("/retirement");
  revalidatePath("/dashboard");
}

async function updateRetirementBalance(formData: FormData) {
  "use server";

  const accountId = String(formData.get("accountId") ?? "");
  const currentBalance = Number(formData.get("currentBalance") ?? 0);

  await prisma.retirementAccount.update({
    where: { id: accountId },
    data: {
      currentBalance,
      lastUpdated: new Date(),
    },
  });

  revalidatePath("/retirement");
  revalidatePath("/dashboard");
}

async function updateRetirementContribution(formData: FormData) {
  "use server";

  const accountId = String(formData.get("accountId") ?? "");
  const monthlyContribution = formData.get("monthlyContribution")
    ? Number(formData.get("monthlyContribution"))
    : null;
  const annualContribution = formData.get("annualContribution")
    ? Number(formData.get("annualContribution"))
    : null;

  await prisma.retirementAccount.update({
    where: { id: accountId },
    data: {
      monthlyContribution,
      annualContribution,
      lastUpdated: new Date(),
    },
  });

  revalidatePath("/retirement");
  revalidatePath("/dashboard");
}

async function updateRetirementAccountDetails(formData: FormData) {
  "use server";

  const accountId = String(formData.get("accountId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "").toUpperCase() as RetirementAccountType;

  if (!accountId || !name || !Object.values(RetirementAccountType).includes(type)) {
    throw new Error("Valid account name and type are required.");
  }

  const duplicate = await prisma.retirementAccount.findFirst({
    where: {
      name,
      type,
      NOT: { id: accountId },
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new Error("An account with this name and type already exists.");
  }

  await prisma.retirementAccount.update({
    where: { id: accountId },
    data: { name, type },
  });

  revalidatePath("/retirement");
  revalidatePath("/dashboard");
}

export default async function RetirementPage() {
  const accounts = await getRetirementAccounts();

  const totalBalance = accounts.reduce((sum, account) => sum + account.currentBalance, 0);
  const totalContributed = accounts.reduce(
    (sum, account) => sum + account.contributedAmount,
    0
  );
  const totalGain = totalBalance - totalContributed;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <details open className="rounded-xl border border-blue-900/10 bg-white/75">
          <summary className="cursor-pointer list-none p-4 text-base font-semibold text-blue-950">
            <span className="flex items-center justify-between">Add Retirement Account <span className="text-xs font-normal text-blue-900/60">Expand</span></span>
          </summary>
          <form action={addRetirementAccount} className="space-y-3 px-4 pb-4">

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm text-blue-950">
                Account Name
              </label>
              <input
                id="name"
                name="name"
                required
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="type" className="mb-1 block text-sm text-blue-950">
                Account Type
              </label>
              <select
                id="type"
                name="type"
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              >
                <option value="EPF">EPF</option>
                <option value="PPF">PPF</option>
                <option value="NPS">NPS</option>
              </select>
            </div>
            <div>
              <label htmlFor="currentBalance" className="mb-1 block text-sm text-blue-950">
                Current Balance
              </label>
              <input
                id="currentBalance"
                name="currentBalance"
                type="number"
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lastUpdated" className="mb-1 block text-sm text-blue-950">
                Last Updated
              </label>
              <input
                id="lastUpdated"
                name="lastUpdated"
                type="date"
                required
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="monthlyContribution" className="mb-1 block text-sm text-blue-950">
                Monthly Contribution (optional)
              </label>
              <input
                id="monthlyContribution"
                name="monthlyContribution"
                type="number"
                min="0"
                step="0.01"
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="annualContribution" className="mb-1 block text-sm text-blue-950">
                Annual Contribution (optional)
              </label>
              <input
                id="annualContribution"
                name="annualContribution"
                type="number"
                min="0"
                step="0.01"
                className="w-full rounded-lg border border-blue-900/15 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

            <Button type="submit">Add Account</Button>
          </form>
        </details>

        <Card>
          <CardHeader>
            <CardTitle>Retirement Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-blue-950/90">
            <p>Total Balance: {formatInr(totalBalance)}</p>
            <p>Total Contributed: {formatInr(totalContributed)}</p>
            <p>Gain/Loss: {formatInr(totalGain)}</p>
            <p className="text-xs text-blue-900/75 pt-2">
              Summary includes EPF, PPF, and NPS accounts.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Retirement Accounts</CardTitle>
          <div className="text-xs text-blue-900/70 mt-2">
            <p><strong>Contributed:</strong> Actual contributions made from the account start date</p>
            <p><strong>Gain/Loss:</strong> Balance growth beyond contributions (earned returns)</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {accounts.map((account) => (
            <div key={account.id} className="rounded-lg border border-blue-900/15 bg-blue-50/30 p-4">
              <div className="mb-3 grid gap-2 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-blue-900/70">Account Type</p>
                  <p className="font-medium text-blue-950">{account.type}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-900/70">Account Name</p>
                  <p className="font-medium text-blue-950">{account.name}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-900/70">Last Updated</p>
                  <p className="text-sm text-blue-950">{account.lastUpdated.toLocaleDateString("en-IN")}</p>
                </div>
              </div>

              <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg bg-white/80 p-3">
                  <p className="text-xs text-blue-900/75">Current Balance</p>
                  <p className="text-lg font-semibold text-blue-950">{formatInr(account.currentBalance)}</p>
                </div>
                <div className="rounded-lg bg-white/80 p-3">
                  <p className="text-xs text-blue-900/75">Total Contributed</p>
                  <p className="text-lg font-semibold text-blue-950">{formatInr(account.contributedAmount)}</p>
                </div>
                <div className="rounded-lg bg-white/80 p-3">
                  <p className="text-xs text-blue-900/75">Gain/Loss</p>
                  <p className={`text-lg font-semibold ${account.gainLoss >= 0 ? "text-green-700" : "text-red-700"}`}>
                    {formatInr(account.gainLoss)}
                  </p>
                </div>
                <div className="rounded-lg bg-white/80 p-3">
                  <p className="text-xs text-blue-900/75">Return %</p>
                  <p className={`text-lg font-semibold ${account.gainPct === null || account.gainPct >= 0 ? "text-green-700" : "text-red-700"}`}>
                    {account.gainPct === null ? "-" : `${account.gainPct.toFixed(2)}%`}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <details className="space-y-2 rounded-lg border border-blue-900/10 bg-white/45 p-3 sm:col-span-2 lg:col-span-3">
                  <summary className="cursor-pointer text-xs font-medium text-blue-950">Edit Account Name / Type</summary>
                  <form action={updateRetirementAccountDetails} className="grid gap-2 sm:grid-cols-[1fr_160px_auto] sm:items-end">
                    <input type="hidden" name="accountId" value={account.id} />
                    <div>
                      <label htmlFor={`account-name-${account.id}`} className="mb-1 block text-xs text-blue-900/75">Account Name</label>
                      <input
                        id={`account-name-${account.id}`}
                        name="name"
                        defaultValue={account.name}
                        required
                        className="w-full rounded border border-blue-900/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`account-type-${account.id}`} className="mb-1 block text-xs text-blue-900/75">Type</label>
                      <select
                        id={`account-type-${account.id}`}
                        name="type"
                        defaultValue={account.type}
                        className="w-full rounded border border-blue-900/15 px-3 py-2 text-sm"
                      >
                        <option value="EPF">EPF</option>
                        <option value="PPF">PPF</option>
                        <option value="NPS">NPS</option>
                      </select>
                    </div>
                    <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">Save Details</Button>
                  </form>
                </details>

                {/* Update Balance */}
                <form action={updateRetirementBalance} className="space-y-2">
                  <input type="hidden" name="accountId" value={account.id} />
                  <label className="text-xs font-medium text-blue-950">Update Current Balance</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="currentBalance"
                      defaultValue={account.currentBalance}
                      min="0"
                      step="0.01"
                      className="flex-1 rounded border border-blue-900/15 px-3 py-2 text-sm"
                    />
                    <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                      Save
                    </Button>
                  </div>
                </form>

                {/* Update Contributions */}
                <form action={updateRetirementContribution} className="space-y-2">
                  <input type="hidden" name="accountId" value={account.id} />
                  <label className="text-xs font-medium text-blue-950">Monthly Contribution</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="monthlyContribution"
                      defaultValue={account.monthlyContribution ?? ""}
                      min="0"
                      step="0.01"
                      placeholder="₹0"
                      className="flex-1 rounded border border-blue-900/15 px-3 py-2 text-sm"
                    />
                    <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                      Set
                    </Button>
                  </div>
                  <p className="text-xs text-blue-900/70">
                    {account.monthlyContribution
                      ? `Annual: ${formatInr(account.monthlyContribution * 12)}`
                      : "Set monthly contribution amount"}
                  </p>
                </form>

                {/* Annual Contribution Info */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-blue-950">Annual Target</label>
                  <div className="rounded border border-blue-900/15 bg-white/50 px-3 py-2 text-sm">
                    {account.annualContribution
                      ? formatInr(account.annualContribution)
                      : "Not set"}
                  </div>
                  <p className="text-xs text-blue-900/70">Reference only</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
