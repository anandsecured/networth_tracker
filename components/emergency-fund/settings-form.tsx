import { Button } from "@/components/ui/button";

export function EmergencySettingsForm({
  defaultTarget,
  defaultExpenses,
  action,
}: {
  defaultTarget: number;
  defaultExpenses: number;
  action: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
      <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
        <span className="flex items-center justify-between">Emergency Planning Inputs <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
      </summary>
      <form action={action} className="space-y-3 px-4 pb-4">

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="targetReserve" className="mb-1 block text-sm text-emerald-950">Target Emergency Reserve</label>
          <input
            id="targetReserve"
            name="targetReserve"
            type="number"
            min="0"
            step="0.01"
            defaultValue={defaultTarget || undefined}
            className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="essentialMonthlyExpenses" className="mb-1 block text-sm text-emerald-950">Essential Monthly Expenses</label>
          <input
            id="essentialMonthlyExpenses"
            name="essentialMonthlyExpenses"
            type="number"
            min="0"
            step="0.01"
            defaultValue={defaultExpenses || undefined}
            className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

        <Button type="submit">Save Settings</Button>
      </form>
    </details>
  );
}
