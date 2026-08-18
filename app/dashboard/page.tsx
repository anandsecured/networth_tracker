import { AllocationChart } from "@/components/dashboard/allocation-chart";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardData } from "@/lib/services/dashboard";
import { formatInr } from "@/lib/utils";

const allocationColors = {
  emergencyReserve: "#2f855a",
  mutualFunds: "#14532d",
  stocksEtf: "#166534",
  gold: "#7c9a3f",
  epf: "#355e3b",
  ppf: "#4c7a5f",
  nps: "#79a37f",
} as const;

export default async function DashboardPage() {
  const { summary, allocation, emergency, warnings } = await getDashboardData();

  const slices = [
    { name: "Emergency Reserve", value: allocation.emergencyReserve, color: allocationColors.emergencyReserve },
    { name: "Mutual Funds", value: allocation.mutualFunds, color: allocationColors.mutualFunds },
    { name: "Stocks / ETFs", value: allocation.stocksEtf, color: allocationColors.stocksEtf },
    { name: "Gold", value: allocation.gold, color: allocationColors.gold },
    { name: "EPF", value: allocation.epf, color: allocationColors.epf },
    { name: "PPF", value: allocation.ppf, color: allocationColors.ppf },
    { name: "NPS", value: allocation.nps, color: allocationColors.nps },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Net Worth"
          value={summary.totalNetWorth}
          description="All tracked categories"
        />
        <SummaryCard
          title="Investment Value"
          value={summary.investmentValue}
          description="Mutual funds, stocks, gold and retirement"
        />
        <SummaryCard
          title="Emergency Reserve"
          value={summary.emergencyReserve}
          description="Immediate cash + near-cash (MF + arbitrage accounts)"
        />
        <SummaryCard
          title="Total Gain/Loss"
          value={summary.totalGainLoss}
          description={`Return ${summary.investmentReturnPct.toFixed(2)}%`}
        />
      </div>

      <AllocationChart slices={slices} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="bg-gradient-to-br from-emerald-50/88 to-lime-50/70">
          <CardHeader>
            <CardTitle>Emergency Reserve Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-emerald-950/90">
            <p>Immediate Cash: {formatInr(emergency.immediateCash)}</p>
            <p>Near-Cash (MF + Arbitrage accounts): {formatInr(emergency.nearCashValue)}</p>
            <p>Total Reserve: {formatInr(summary.emergencyReserve)}</p>
            <p>Target: {formatInr(emergency.targetReserve)}</p>
            <p>Funding: {summary.emergencyFundingPct.toFixed(1)}%</p>
            <p>Coverage: {summary.emergencyCoverageMonths.toFixed(1)} months</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-teal-50/88 to-emerald-50/72">
          <CardHeader>
            <CardTitle>Data Freshness and Warnings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-emerald-950/85">
            {warnings.length === 0 ? (
              <p>No active warnings. Market data appears available for tracked funds.</p>
            ) : (
              warnings.map((warning) => <p key={warning}>{warning}</p>)
            )}
            <p>Stocks and Gold are not yet included in valuation until their modules are implemented.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
