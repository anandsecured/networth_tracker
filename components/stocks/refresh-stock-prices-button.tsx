"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type RefreshResponse = {
  refreshedAt: string;
  statuses: Array<{ source: string; ok: boolean; message: string }>;
};

export function RefreshStockPricesButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refreshPrices() {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/market-data/refresh?source=stocks", {
        method: "POST",
      });
      const payload = (await response.json()) as RefreshResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Stock price refresh failed");
      }

      const status = payload.statuses.find((item) => item.source === "Stocks");
      setMessage(status?.message ?? "Stock price refresh completed.");
      window.location.reload();
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : String(refreshError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-emerald-900/10 bg-white/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-950">Current Market Price</p>
          <p className="text-xs text-emerald-900/75">
            Fetches the latest available daily CMP for every holding from Yahoo Finance.
          </p>
        </div>
        <Button onClick={refreshPrices} disabled={loading} type="button">
          {loading ? "Fetching CMP..." : "Refresh CMP"}
        </Button>
      </div>
      {message ? <p className="mt-3 text-sm text-emerald-900">{message}</p> : null}
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
