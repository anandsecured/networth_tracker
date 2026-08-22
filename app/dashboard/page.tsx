import { AllocationChart } from "@/components/dashboard/allocation-chart";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getInvestmentOverview } from "@/lib/services/investments";
import { formatInr } from "@/lib/utils";

const palette = ["#166534", "#15803d", "#65a30d", "#0f766e", "#0f766e", "#14532d", "#365314"] as const;

export default async function DashboardPage() {
  const { summary, types } = await getInvestmentOverview();

  const slices = types
    .filter((type) => type.currentValue > 0)
    .map((type, index) => ({
      name: type.name,
      value: type.currentValue,
      color: palette[index % palette.length],
    }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Portfolio Value"
          value={summary.totalCurrentValue}
          description="Sum of all investment entries"
        />
        <SummaryCard
          title="Total Invested"
          value={summary.totalInvestedValue}
          description="Total amount you have invested"
        />
        <SummaryCard
          title="Gain / Loss"
          value={summary.totalGainLoss}
          description={summary.totalGainLoss >= 0 ? "Overall gain" : "Overall loss"}
        />
        <Card className="bg-gradient-to-br from-white/96 to-emerald-50/75">
          <CardHeader>
            <p className="text-sm text-emerald-900/80">Investment Types</p>
            <CardTitle className="text-2xl text-emerald-950">{summary.typeCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-emerald-900/75">{summary.entryCount} total holdings tracked</p>
          </CardContent>
        </Card>
      </div>

      {slices.length > 0 ? (
        <AllocationChart slices={slices} />
      ) : (
        <Card className="bg-gradient-to-br from-white/96 to-emerald-50/75">
          <CardHeader>
            <CardTitle>Start Tracking Your Investments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-emerald-950/85">
            <p>No investment entries available yet.</p>
            <p>Add your first investment type and entry from the Investments page.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="bg-gradient-to-br from-emerald-50/88 to-lime-50/70">
          <CardHeader>
            <CardTitle>Portfolio Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-emerald-950/90">
            <p>Current Value: {formatInr(summary.totalCurrentValue)}</p>
            <p>Invested Value: {formatInr(summary.totalInvestedValue)}</p>
            <p>Difference: {formatInr(summary.totalGainLoss)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-teal-50/88 to-emerald-50/72">
          <CardHeader>
            <CardTitle>How This Version Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-emerald-950/85">
            <p>This app now starts with zero template data.</p>
            <p>You create custom investment types (for example: Crypto, Real Estate, Bonds).</p>
            <p>Then add entries under each type with current and invested values.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
