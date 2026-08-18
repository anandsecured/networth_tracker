"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";

type FundOption = {
  id: string | null;
  name: string;
  schemeCode: string;
  isin: string | null;
  source?: "LOCAL" | "AMFI";
};

export function MutualFundTransactionForm({
  funds,
  action,
}: {
  funds: FundOption[];
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [searchMode, setSearchMode] = useState<"name" | "schemeCode">("name");
  const [query, setQuery] = useState("");
  const [remoteResults, setRemoteResults] = useState<FundOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFund, setSelectedFund] = useState<FundOption | null>(null);

  const filteredFunds = useMemo<FundOption[]>(() => {
    const trimmed = query.trim().toLowerCase();

    const merged = [...remoteResults, ...funds.filter((fund) => !remoteResults.some((item) => item.id === fund.id))];

    if (!trimmed) {
      return merged.slice(0, 20);
    }

    return merged.filter(
      (fund) =>
        searchMode === "name"
          ? fund.name.toLowerCase().includes(trimmed)
          : fund.schemeCode.toLowerCase().includes(trimmed)
    );
  }, [funds, query, remoteResults, searchMode]);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < (searchMode === "name" ? 2 : 1)) {
      setRemoteResults([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/funds/search?q=${encodeURIComponent(trimmed)}&mode=${searchMode}`
        );

        if (!response.ok) {
          setRemoteResults([]);
          return;
        }

        const payload = (await response.json()) as { results: FundOption[] };
        setRemoteResults(payload.results);
      } catch {
        setRemoteResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [query, searchMode]);

  const selectedSchemeCode = selectedFund?.schemeCode ?? "";
  const selectedAssetId = selectedFund?.id ?? "";
  const selectedFundName = selectedFund?.name ?? "";
  const selectedIsin = selectedFund?.isin ?? "";

  return (
    <details open className="rounded-xl border border-emerald-900/10 bg-white/75">
      <summary className="cursor-pointer list-none p-4 text-base font-semibold text-emerald-950">
        <span className="flex items-center justify-between">Add Mutual Fund Transaction <span className="text-xs font-normal text-emerald-900/60">Expand</span></span>
      </summary>
      <form action={action} className="space-y-4 px-4 pb-4">
        <input type="hidden" name="assetId" value={selectedAssetId} />
      <input type="hidden" name="schemeCode" value={selectedSchemeCode} />
      <input type="hidden" name="fundName" value={selectedFundName} />
      <input type="hidden" name="isin" value={selectedIsin} />

      <div>
        <div className="grid gap-3 sm:grid-cols-[180px_1fr] sm:items-end">
          <div>
            <label htmlFor="fund-search-mode" className="mb-1 block text-sm font-medium text-emerald-950">
              Search By
            </label>
            <select
              id="fund-search-mode"
              value={searchMode}
              onChange={(event) => {
                setSearchMode(event.target.value as "name" | "schemeCode");
                setQuery("");
                setSelectedFund(null);
              }}
              className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
            >
              <option value="name">Fund Name</option>
              <option value="schemeCode">Scheme Code</option>
            </select>
          </div>
          <div>
            <label htmlFor="fund-search" className="mb-1 block text-sm font-medium text-emerald-950">
              {searchMode === "name" ? "Fund Name" : "Scheme Code"}
            </label>
            <input
              id="fund-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              inputMode={searchMode === "schemeCode" ? "numeric" : "text"}
              placeholder={searchMode === "name" ? "Parag Parikh, UTI, Invesco..." : "Enter scheme code, e.g. 122639"}
              className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none ring-0 focus:border-emerald-600"
            />
          </div>
        </div>
        <p className="mt-1 text-xs text-emerald-900/75">
          {loading
            ? "Searching funds..."
            : searchMode === "name"
              ? "Search local + AMFI funds by name."
              : "Search local + AMFI funds by scheme code."}
        </p>
      </div>

      <div>
        <label htmlFor="fund-select" className="mb-1 block text-sm font-medium text-emerald-950">
          Fund (scheme code auto-selected)
        </label>
        <select
          id="fund-select"
          required
          value={selectedFund ? `${selectedFund.schemeCode}|${selectedFund.id ?? ""}` : ""}
          onChange={(event) => {
            const match = filteredFunds.find(
              (fund) => `${fund.schemeCode}|${fund.id ?? ""}` === event.target.value
            );
            setSelectedFund(match ?? null);
          }}
          className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none ring-0 focus:border-emerald-600"
        >
          <option value="">Select a mutual fund</option>
          {filteredFunds.map((fund) => (
            <option key={`${fund.schemeCode}-${fund.id ?? fund.source ?? "amfi"}`} value={`${fund.schemeCode}|${fund.id ?? ""}`}>
              {fund.name} ({fund.schemeCode}){fund.source === "AMFI" ? " [AMFI]" : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="schemeCodeView" className="mb-1 block text-sm text-emerald-950">Scheme Code</label>
          <input
            id="schemeCodeView"
            value={selectedSchemeCode}
            readOnly
            placeholder="Auto-populated from selected fund"
            className="w-full rounded-lg border border-emerald-900/15 bg-emerald-50/65 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="isinView" className="mb-1 block text-sm text-emerald-950">ISIN</label>
          <input
            id="isinView"
            value={selectedIsin}
            readOnly
            placeholder="Auto-populated when available"
            className="w-full rounded-lg border border-emerald-900/15 bg-emerald-50/65 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="date" className="mb-1 block text-sm text-emerald-950">Date</label>
          <input id="date" name="date" type="date" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="transactionType" className="mb-1 block text-sm text-emerald-950">Type</label>
          <select id="transactionType" name="transactionType" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm">
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
            <option value="DIVIDEND">DIVIDEND</option>
          </select>
        </div>

        <div>
          <label htmlFor="platform" className="mb-1 block text-sm text-emerald-950">Platform</label>
          <input id="platform" name="platform" required placeholder="Groww / AMC" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="amount" className="mb-1 block text-sm text-emerald-950">Amount</label>
          <input id="amount" name="amount" type="number" step="0.01" min="0" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="units" className="mb-1 block text-sm text-emerald-950">Units</label>
          <input id="units" name="units" type="number" step="0.0001" min="0" required className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>

        <div>
          <label htmlFor="nav" className="mb-1 block text-sm text-emerald-950">NAV</label>
          <input id="nav" name="nav" type="number" step="0.0001" min="0" placeholder="For BUY and optional SELL" className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm text-emerald-950">Notes</label>
        <textarea id="notes" name="notes" rows={2} className="w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm" />
      </div>

        <Button type="submit">Add Transaction</Button>
      </form>
    </details>
  );
}
