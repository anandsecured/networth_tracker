"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type RefreshResponse = {
  refreshedAt: string;
  statuses: Array<{ source: string; ok: boolean; message: string }>;
};

export function RefreshMarketDataButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RefreshResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onRefresh = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/market-data/refresh", { method: "POST" });
      const payload = (await response.json()) as RefreshResponse;

      if (!response.ok) {
        throw new Error("Refresh request failed");
      }

      setResult(payload);
      window.location.reload();
    } catch (refreshError) {
      setError(String(refreshError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-emerald-900/10 bg-white/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-emerald-950">Refresh Market Data</p>
          <p className="text-xs text-emerald-900/75">AMFI NAV, stock prices, and gold prices</p>
        </div>
        <Button onClick={onRefresh} disabled={loading} size="sm">
          {loading ? "Refreshing..." : "Refresh Market Data"}
        </Button>
      </div>

      {error ? <p className="mt-2 text-xs text-red-700">{error}</p> : null}

      {result ? (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-emerald-950">
          <span>Updated {new Date(result.refreshedAt).toLocaleString("en-IN")}</span>
          {result.statuses.map((status) => (
            <span key={status.source} className={status.ok ? "text-emerald-700" : "text-red-700"}>
              {status.source}: {status.ok ? "OK" : "Failed"}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
