import { revalidatePath } from "next/cache";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getDashboardData } from "@/lib/services/dashboard";
import { formatInr } from "@/lib/utils";

const planCategories = ["Mutual Funds", "Stocks / ETFs", "Gold", "EPF", "PPF", "NPS"];

function numberValue(value: FormDataEntryValue | null) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

async function addInvestmentPlan(formData: FormData) {
  "use server";

  const assetCategory = String(formData.get("assetCategory") ?? "").trim();
  const monthlyTarget = numberValue(formData.get("monthlyTarget"));
  const annualTarget = numberValue(formData.get("annualTarget"));

  if (!assetCategory || annualTarget <= 0) {
    throw new Error("Category and annual target are required.");
  }

  await prisma.investmentPlan.create({
    data: {
      assetCategory,
      monthlyTarget: monthlyTarget > 0 ? monthlyTarget : null,
      annualTarget,
    },
  });

  revalidatePath("/investment-plan");
}

async function updateInvestmentPlan(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  const assetCategory = String(formData.get("assetCategory") ?? "").trim();
  const monthlyTarget = numberValue(formData.get("monthlyTarget"));
  const annualTarget = numberValue(formData.get("annualTarget"));

  if (!id || !planCategories.includes(assetCategory) || annualTarget <= 0) {
    throw new Error("A valid category, plan, and annual target are required.");
  }

  await prisma.investmentPlan.update({
    where: { id },
    data: {
      assetCategory,
      monthlyTarget: monthlyTarget > 0 ? monthlyTarget : null,
      annualTarget,
    },
  });

  revalidatePath("/investment-plan");
}

async function toggleInvestmentPlan(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "false") === "true";

  await prisma.investmentPlan.update({
    where: { id },
    data: { active: !active },
  });

  revalidatePath("/investment-plan");
}

export default async function InvestmentPlanPage() {
  const [plans, dashboard] = await Promise.all([
    prisma.investmentPlan.findMany({ orderBy: [{ active: "desc" }, { assetCategory: "asc" }] }),
    getDashboardData(),
  ]);

  const trackedValues: Record<string, number> = {
    "Mutual Funds": dashboard.allocation.mutualFunds,
    "Stocks / ETFs": dashboard.allocation.stocksEtf,
    Gold: dashboard.allocation.gold,
    EPF: dashboard.allocation.epf,
    PPF: dashboard.allocation.ppf,
    NPS: dashboard.allocation.nps,
  };

  const activePlans = plans.filter((plan) => plan.active);
  const annualTargetTotal = activePlans.reduce((sum, plan) => sum + Number(plan.annualTarget), 0);
  const trackedValueTotal = activePlans.reduce(
    (sum, plan) => sum + (trackedValues[plan.assetCategory] ?? 0),
    0
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-emerald-950">Investment Plan</h1>
        <p className="mt-1 text-sm text-emerald-900/70">
          Set annual and monthly targets for each investment category.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Active Plans</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold text-emerald-950">{activePlans.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Annual Target</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold text-emerald-950">{formatInr(annualTargetTotal)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tracked Portfolio Value</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-emerald-950">{formatInr(trackedValueTotal)}</p>
            <p className="mt-1 text-xs text-emerald-900/65">Reference value, not annual contributions</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <details open>
            <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
              <span className="flex items-center justify-between">Add Investment Target <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
            </summary>
            <form action={addInvestmentPlan} className="grid gap-3 px-4 pb-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
            <div>
              <label htmlFor="assetCategory" className="mb-1 block text-sm text-emerald-950">Category</label>
              <select id="assetCategory" name="assetCategory" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
                {planCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="monthlyTarget" className="mb-1 block text-sm text-emerald-950">Monthly Target</label>
              <input id="monthlyTarget" name="monthlyTarget" type="number" min="0" step="0.01" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="annualTarget" className="mb-1 block text-sm text-emerald-950">Annual Target</label>
              <input id="annualTarget" name="annualTarget" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
            </div>
            <Button type="submit">Add Target</Button>
            </form>
          </details>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Targets & Progress</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {plans.length === 0 ? (
            <p className="py-6 text-center text-sm text-emerald-900/65">No investment targets configured yet.</p>
          ) : plans.map((plan) => {
            const annualTarget = Number(plan.annualTarget);
            const trackedValue = trackedValues[plan.assetCategory] ?? 0;
            const progress = annualTarget > 0 ? Math.min((trackedValue / annualTarget) * 100, 100) : 0;

            return (
              <div key={plan.id} className={`rounded-lg border p-4 ${plan.active ? "border-emerald-900/12 bg-emerald-50/35" : "border-slate-200 bg-slate-50"}`}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-emerald-950">{plan.assetCategory}</p>
                    <p className="text-xs text-emerald-900/65">{plan.active ? "Active target" : "Paused"}</p>
                  </div>
                  <p className="text-sm font-medium text-emerald-950">{progress.toFixed(1)}% reference progress</p>
                </div>
                <div className="mb-3 h-2 overflow-hidden rounded-full bg-emerald-900/10">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${progress}%` }} />
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                  <div><p className="text-xs text-emerald-900/65">Monthly Target</p><p className="font-medium text-emerald-950">{plan.monthlyTarget ? formatInr(Number(plan.monthlyTarget)) : "Not set"}</p></div>
                  <div><p className="text-xs text-emerald-900/65">Annual Target</p><p className="font-medium text-emerald-950">{formatInr(annualTarget)}</p></div>
                  <div><p className="text-xs text-emerald-900/65">Current Tracked Value</p><p className="font-medium text-emerald-950">{formatInr(trackedValue)}</p></div>
                  <div className="flex gap-2">
                    <form action={updateInvestmentPlan} className="flex gap-2">
                      <input type="hidden" name="id" value={plan.id} />
                      <select name="assetCategory" defaultValue={plan.assetCategory} aria-label="Investment category" className="w-32 rounded border border-emerald-900/15 px-2 py-1 text-xs">
                        {planCategories.map((category) => <option key={category}>{category}</option>)}
                      </select>
                      <input type="number" name="monthlyTarget" defaultValue={plan.monthlyTarget ? Number(plan.monthlyTarget) : ""} min="0" step="0.01" aria-label="Monthly target" className="w-24 rounded border border-emerald-900/15 px-2 py-1 text-xs" />
                      <input type="number" name="annualTarget" defaultValue={annualTarget} min="0" step="0.01" aria-label="Annual target" className="w-24 rounded border border-emerald-900/15 px-2 py-1 text-xs" />
                      <Button type="submit" size="sm">Save</Button>
                    </form>
                    <form action={toggleInvestmentPlan}>
                      <input type="hidden" name="id" value={plan.id} />
                      <input type="hidden" name="active" value={String(plan.active)} />
                      <Button type="submit" size="sm" variant="outline">{plan.active ? "Pause" : "Activate"}</Button>
                    </form>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
