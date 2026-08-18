import { RefreshMarketDataButton } from "@/components/mutual-funds/refresh-market-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SETTINGS_KEYS, getSettings } from "@/lib/services/settings";

export default async function MarketDataPage() {
  const settings = await getSettings([
    SETTINGS_KEYS.lastRefreshAt,
    SETTINGS_KEYS.lastRefreshAmfi,
    SETTINGS_KEYS.lastRefreshStocks,
    SETTINGS_KEYS.lastRefreshGold,
  ]);

  return (
    <div className="space-y-5">
      <RefreshMarketDataButton />

      <Card>
        <CardHeader>
          <CardTitle>Data Source Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-emerald-950/90">
          <p>
            Last refreshed:{" "}
            {settings[SETTINGS_KEYS.lastRefreshAt]
              ? new Date(settings[SETTINGS_KEYS.lastRefreshAt] as string).toLocaleString("en-IN")
              : "Never"}
          </p>
          <p>AMFI NAV: {settings[SETTINGS_KEYS.lastRefreshAmfi] ?? "Not refreshed yet"}</p>
          <p>Stocks: {settings[SETTINGS_KEYS.lastRefreshStocks] ?? "Not refreshed yet"}</p>
          <p>Gold: {settings[SETTINGS_KEYS.lastRefreshGold] ?? "Not refreshed yet"}</p>
        </CardContent>
      </Card>
    </div>
  );
}
