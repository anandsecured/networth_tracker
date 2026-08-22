import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/services/number";

const DEFAULT_USER_ID = "default-user";

export async function ensureDefaultUser() {
  return prisma.userProfile.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      name: "Default User",
    },
  });
}

export async function getInvestmentOverview() {
  const user = await ensureDefaultUser();

  const types = await prisma.investmentType.findMany({
    where: { userId: user.id, active: true },
    include: {
      entries: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const normalizedTypes = types.map((type) => {
    const currentValue = type.entries.reduce((sum, entry) => sum + toNumber(entry.currentValue), 0);
    const investedValue = type.entries.reduce(
      (sum, entry) => sum + (entry.investedValue ? toNumber(entry.investedValue) : 0),
      0
    );

    return {
      id: type.id,
      name: type.name,
      notes: type.notes,
      currentValue,
      investedValue,
      entries: type.entries.map((entry) => ({
        id: entry.id,
        name: entry.name,
        currentValue: toNumber(entry.currentValue),
        investedValue: entry.investedValue ? toNumber(entry.investedValue) : null,
        notes: entry.notes,
        asOfDate: entry.asOfDate,
      })),
    };
  });

  const totalCurrentValue = normalizedTypes.reduce((sum, type) => sum + type.currentValue, 0);
  const totalInvestedValue = normalizedTypes.reduce((sum, type) => sum + type.investedValue, 0);

  return {
    user,
    types: normalizedTypes,
    summary: {
      totalCurrentValue,
      totalInvestedValue,
      totalGainLoss: totalCurrentValue - totalInvestedValue,
      typeCount: normalizedTypes.length,
      entryCount: normalizedTypes.reduce((sum, type) => sum + type.entries.length, 0),
    },
  };
}
