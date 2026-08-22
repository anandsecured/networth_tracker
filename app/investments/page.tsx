import { revalidatePath } from "next/cache";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getInvestmentOverview, ensureDefaultUser } from "@/lib/services/investments";
import { formatInr } from "@/lib/utils";

function toNumberField(value: FormDataEntryValue | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function addInvestmentType(formData: FormData) {
  "use server";

  const name = String(formData.get("name") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!name) {
    return;
  }

  const user = await ensureDefaultUser();

  await prisma.investmentType.upsert({
    where: {
      userId_name: {
        userId: user.id,
        name,
      },
    },
    update: {
      notes: notes || null,
      active: true,
    },
    create: {
      userId: user.id,
      name,
      notes: notes || null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/investments");
}

async function addInvestmentEntry(formData: FormData) {
  "use server";

  const investmentTypeId = String(formData.get("investmentTypeId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const currentValue = toNumberField(formData.get("currentValue"));
  const investedValue = toNumberField(formData.get("investedValue"));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!investmentTypeId || !name || currentValue === null || currentValue < 0) {
    return;
  }

  const user = await ensureDefaultUser();

  const type = await prisma.investmentType.findFirst({
    where: {
      id: investmentTypeId,
      userId: user.id,
      active: true,
    },
    select: { id: true },
  });

  if (!type) {
    return;
  }

  await prisma.investmentEntry.create({
    data: {
      userId: user.id,
      investmentTypeId: type.id,
      name,
      currentValue,
      investedValue: investedValue !== null && investedValue >= 0 ? investedValue : null,
      notes: notes || null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/investments");
}

export default async function InvestmentsPage() {
  const { types } = await getInvestmentOverview();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="bg-gradient-to-br from-white/95 to-emerald-50/70">
          <CardHeader>
            <CardTitle>Add Investment Type</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addInvestmentType} className="space-y-3">
              <div>
                <label htmlFor="type-name" className="mb-1 block text-sm font-medium text-emerald-950">
                  Type Name
                </label>
                <input
                  id="type-name"
                  name="name"
                  required
                  placeholder="Example: Crypto, Real Estate, Bonds"
                  className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 placeholder:text-emerald-700/45 focus:ring-2"
                />
              </div>
              <div>
                <label htmlFor="type-notes" className="mb-1 block text-sm font-medium text-emerald-950">
                  Notes (optional)
                </label>
                <textarea
                  id="type-notes"
                  name="notes"
                  rows={3}
                  placeholder="Anything useful about this type"
                  className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 placeholder:text-emerald-700/45 focus:ring-2"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Save Type
              </button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-white/95 to-teal-50/70">
          <CardHeader>
            <CardTitle>Add Investment Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addInvestmentEntry} className="space-y-3">
              <div>
                <label htmlFor="entry-type" className="mb-1 block text-sm font-medium text-emerald-950">
                  Investment Type
                </label>
                <select
                  id="entry-type"
                  name="investmentTypeId"
                  required
                  disabled={types.length === 0}
                  className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 focus:ring-2"
                >
                  <option value="">Select a type</option>
                  {types.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="entry-name" className="mb-1 block text-sm font-medium text-emerald-950">
                  Entry Name
                </label>
                <input
                  id="entry-name"
                  name="name"
                  required
                  placeholder="Example: Bitcoin Wallet, SGB 2025, Rental Flat"
                  disabled={types.length === 0}
                  className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 placeholder:text-emerald-700/45 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="current-value" className="mb-1 block text-sm font-medium text-emerald-950">
                    Current Value
                  </label>
                  <input
                    id="current-value"
                    name="currentValue"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    disabled={types.length === 0}
                    className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
                <div>
                  <label htmlFor="invested-value" className="mb-1 block text-sm font-medium text-emerald-950">
                    Invested Value (optional)
                  </label>
                  <input
                    id="invested-value"
                    name="investedValue"
                    type="number"
                    step="0.01"
                    min="0"
                    disabled={types.length === 0}
                    className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="entry-notes" className="mb-1 block text-sm font-medium text-emerald-950">
                  Notes (optional)
                </label>
                <textarea
                  id="entry-notes"
                  name="notes"
                  rows={3}
                  disabled={types.length === 0}
                  className="w-full rounded-lg border border-emerald-900/20 bg-white/90 px-3 py-2 text-sm text-emerald-950 outline-none ring-emerald-300 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={types.length === 0}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Save Entry
              </button>
              {types.length === 0 ? (
                <p className="text-xs text-amber-700">Create at least one investment type before adding entries.</p>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-br from-white/95 to-emerald-50/65">
        <CardHeader>
          <CardTitle>Your Investment Types</CardTitle>
        </CardHeader>
        <CardContent>
          {types.length === 0 ? (
            <p className="text-sm text-emerald-950/80">No investment types yet. Add your first one above.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {types.map((type) => (
                <div key={type.id} className="rounded-lg border border-emerald-900/15 bg-white/80 p-3">
                  <p className="text-sm font-semibold text-emerald-950">{type.name}</p>
                  <p className="mt-1 text-xs text-emerald-900/80">
                    Value: {formatInr(type.currentValue)} | Invested: {formatInr(type.investedValue)}
                  </p>
                  <p className="mt-1 text-xs text-emerald-900/75">Entries: {type.entries.length}</p>
                  {type.notes ? <p className="mt-2 text-xs text-emerald-900/70">{type.notes}</p> : null}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
