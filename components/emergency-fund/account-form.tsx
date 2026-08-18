import { Button } from "@/components/ui/button";

export function EmergencyAccountForm({
  action,
}: {
  action: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
      <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
        <span className="flex items-center justify-between">Add Emergency Account <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
      </summary>
      <form action={action} className="space-y-3 px-4 pb-4">

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm text-emerald-950">Account Name</label>
          <input id="name" name="name" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="type" className="mb-1 block text-sm text-emerald-950">Type</label>
          <select id="type" name="type" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
            <option value="BANK">BANK</option>
            <option value="SAVINGS">SAVINGS</option>
            <option value="ARBITRAGE_FUND">ARBITRAGE_FUND</option>
          </select>
        </div>

        <div>
          <label htmlFor="currentBalance" className="mb-1 block text-sm text-emerald-950">Current Balance</label>
          <input id="currentBalance" name="currentBalance" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="targetAmount" className="mb-1 block text-sm text-emerald-950">Target Amount (optional)</label>
          <input id="targetAmount" name="targetAmount" type="number" min="0" step="0.01" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>
      </div>

        <Button type="submit">Add Account</Button>
      </form>
    </details>
  );
}
