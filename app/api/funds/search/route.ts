import { NextResponse } from "next/server";

import { searchAmfiFundMaster } from "@/lib/market-data/mutual-funds";
import { searchFunds } from "@/lib/services/mutual-funds";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const mode = url.searchParams.get("mode") === "schemeCode" ? "schemeCode" : "name";

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  const localResults = await searchFunds(query, mode);

  const mappedLocal = localResults.map((fund) => ({
    id: fund.id,
    name: fund.name,
    schemeCode: fund.schemeCode ?? "",
    isin: fund.isin,
    source: "LOCAL" as const,
  }));

  const localSchemeCodes = new Set(
    mappedLocal.map((fund) => fund.schemeCode).filter((schemeCode) => Boolean(schemeCode))
  );

  let amfiResults: Array<{
    id: null;
    name: string;
    schemeCode: string;
    isin: string | null;
    source: "AMFI";
  }> = [];

  try {
    const amfiMatches = await searchAmfiFundMaster(query, 30, mode);

    amfiResults = amfiMatches
      .filter((fund) => !localSchemeCodes.has(fund.schemeCode))
      .map((fund) => ({
        id: null,
        name: fund.name,
        schemeCode: fund.schemeCode,
        isin: fund.isin,
        source: "AMFI" as const,
      }));
  } catch {
    amfiResults = [];
  }

  const results = [...mappedLocal, ...amfiResults].slice(0, 30);
  return NextResponse.json({ results });
}
