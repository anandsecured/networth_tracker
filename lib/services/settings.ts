import { prisma } from "@/lib/prisma";

export const SETTINGS_KEYS = {
  emergencyTarget: "emergency_target",
  essentialMonthlyExpenses: "essential_monthly_expenses",
  lastRefreshAt: "market_data_last_refresh_at",
  lastRefreshAmfi: "market_data_last_refresh_amfi",
  lastRefreshStocks: "market_data_last_refresh_stocks",
  lastRefreshGold: "market_data_last_refresh_gold",
} as const;

export async function getNumericSetting(key: string, fallback = 0) {
  const row = await prisma.appSetting.findUnique({ where: { key } });

  if (!row) {
    return fallback;
  }

  const parsed = Number(row.value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function setSetting(key: string, value: string) {
  await prisma.appSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function getSettings(keys: string[]) {
  const rows = await prisma.appSetting.findMany({ where: { key: { in: keys } } });
  const map = new Map(rows.map((row) => [row.key, row.value]));

  return keys.reduce<Record<string, string | undefined>>((acc, key) => {
    acc[key] = map.get(key);
    return acc;
  }, {});
}
