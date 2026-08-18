import { parse, isValid } from "date-fns";

import { prisma } from "@/lib/prisma";

const AMFI_NAV_URL = process.env.AMFI_NAV_URL ?? "https://www.amfiindia.com/spages/NAVAll.txt";
const AMFI_FUND_MASTER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

type AmfiFundMasterRecord = {
  schemeCode: string;
  name: string;
  isin: string | null;
};

let amfiFundMasterCache: {
  fetchedAt: number;
  records: AmfiFundMasterRecord[];
} | null = null;

export type LatestNavRecord = {
  schemeCode: string;
  nav: number;
  navDate: Date;
  source: "AMFI" | "MANUAL";
};

export type NavFetchResult = {
  fetchedAt: string;
  records: LatestNavRecord[];
};

function parseAmfiNavText(raw: string): LatestNavRecord[] {
  const lines = raw.split(/\r?\n/);
  const byKey = new Map<string, LatestNavRecord>();

  for (const line of lines) {
    if (!/^\d+;/.test(line)) {
      continue;
    }

    const columns = line.split(";").map((part) => part.trim());

    if (columns.length < 6) {
      continue;
    }

    const schemeCode = columns[0];
    const nav = Number(columns[4]);
    const navDate = parse(columns[5], "dd-MMM-yyyy", new Date());

    if (!Number.isFinite(nav) || !isValid(navDate)) {
      continue;
    }

    const key = `${schemeCode}_${navDate.toISOString().slice(0, 10)}`;

    byKey.set(key, {
      schemeCode,
      nav,
      navDate,
      source: "AMFI",
    });
  }

  return Array.from(byKey.values());
}

function parseAmfiFundMaster(raw: string): AmfiFundMasterRecord[] {
  const lines = raw.split(/\r?\n/);
  const byCode = new Map<string, AmfiFundMasterRecord>();

  for (const line of lines) {
    if (!/^\d+;/.test(line)) {
      continue;
    }

    const columns = line.split(";").map((part) => part.trim());

    if (columns.length < 4) {
      continue;
    }

    const schemeCode = columns[0];
    const isin = columns[1] || columns[2] || null;
    const name = columns[3];

    if (!schemeCode || !name) {
      continue;
    }

    if (!byCode.has(schemeCode)) {
      byCode.set(schemeCode, {
        schemeCode,
        isin,
        name,
      });
    }
  }

  return Array.from(byCode.values());
}

async function getAmfiFundMasterRecords() {
  const now = Date.now();

  if (amfiFundMasterCache && now - amfiFundMasterCache.fetchedAt < AMFI_FUND_MASTER_CACHE_TTL_MS) {
    return amfiFundMasterCache.records;
  }

  const response = await fetch(AMFI_NAV_URL, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`AMFI fund master fetch failed with status ${response.status}`);
  }

  const payload = await response.text();
  const records = parseAmfiFundMaster(payload);

  amfiFundMasterCache = {
    fetchedAt: now,
    records,
  };

  return records;
}

export async function fetchLatestNavData(): Promise<NavFetchResult> {
  const response = await fetch(AMFI_NAV_URL, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`AMFI NAV fetch failed with status ${response.status}`);
  }

  const payload = await response.text();

  return {
    fetchedAt: new Date().toISOString(),
    records: parseAmfiNavText(payload),
  };
}

export async function updateNavDatabase(schemeCodes?: string[]) {
  const fetched = await fetchLatestNavData();
  const filteredRecords =
    schemeCodes && schemeCodes.length > 0
      ? fetched.records.filter((record) => schemeCodes.includes(record.schemeCode))
      : fetched.records;

  let updatedCount = 0;
  const errors: string[] = [];

  for (const record of filteredRecords) {
    try {
      await prisma.navPrice.upsert({
        where: {
          schemeCode_navDate: {
            schemeCode: record.schemeCode,
            navDate: record.navDate,
          },
        },
        update: {
          nav: record.nav,
          source: record.source,
          fetchedAt: new Date(fetched.fetchedAt),
        },
        create: {
          schemeCode: record.schemeCode,
          nav: record.nav,
          navDate: record.navDate,
          source: record.source,
          fetchedAt: new Date(fetched.fetchedAt),
        },
      });

      updatedCount += 1;
    } catch (error) {
      errors.push(
        `Failed scheme ${record.schemeCode} (${record.navDate.toISOString()}): ${String(error)}`
      );
    }
  }

  return {
    updatedCount,
    skippedCount: Math.max(fetched.records.length - filteredRecords.length, 0),
    errors,
    fetchedAt: fetched.fetchedAt,
  };
}

export async function getLatestNav(schemeCode: string): Promise<LatestNavRecord | null> {
  const row = await prisma.navPrice.findFirst({
    where: { schemeCode },
    orderBy: [{ navDate: "desc" }, { fetchedAt: "desc" }],
  });

  if (!row) {
    return null;
  }

  return {
    schemeCode: row.schemeCode,
    nav: Number(row.nav),
    navDate: row.navDate,
    source: row.source === "MANUAL" ? "MANUAL" : "AMFI",
  };
}

export async function searchAmfiFundMaster(
  query: string,
  limit = 20,
  mode: "name" | "schemeCode" = "name"
) {
  const trimmed = query.trim().toLowerCase();

  if (!trimmed) {
    return [];
  }

  const records = await getAmfiFundMasterRecords();

  return records
    .filter(
      (record) =>
        mode === "schemeCode"
          ? record.schemeCode.includes(trimmed)
          : record.name.toLowerCase().includes(trimmed)
    )
    .slice(0, limit);
}
