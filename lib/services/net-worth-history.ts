import { prisma } from "@/lib/prisma";
import { getDashboardData } from "@/lib/services/dashboard";
import { toNumber } from "@/lib/services/number";

export type NetWorthSnapshot = {
  id: string;
  snapshotDate: Date;
  emergencyReserve: number;
  mutualFunds: number;
  stocks: number;
  gold: number;
  epf: number;
  ppf: number;
  nps: number;
  totalNetWorth: number;
};

export async function createNetWorthSnapshot(snapshotDate: Date = new Date()) {
  const dashboardData = await getDashboardData();

  const snapshot = await prisma.netWorthSnapshot.create({
    data: {
      snapshotDate,
      emergencyReserve: dashboardData.allocation.emergencyReserve,
      mutualFunds: dashboardData.allocation.mutualFunds,
      stocks: dashboardData.allocation.stocksEtf,
      gold: dashboardData.allocation.gold,
      epf: dashboardData.allocation.epf,
      ppf: dashboardData.allocation.ppf,
      nps: dashboardData.allocation.nps,
      totalNetWorth: dashboardData.summary.totalNetWorth,
    },
  });

  return convertSnapshot(snapshot);
}

function convertSnapshot(snapshot: any): NetWorthSnapshot {
  return {
    id: snapshot.id,
    snapshotDate: snapshot.snapshotDate,
    emergencyReserve: toNumber(snapshot.emergencyReserve),
    mutualFunds: toNumber(snapshot.mutualFunds),
    stocks: toNumber(snapshot.stocks),
    gold: toNumber(snapshot.gold),
    epf: toNumber(snapshot.epf),
    ppf: toNumber(snapshot.ppf),
    nps: toNumber(snapshot.nps),
    totalNetWorth: toNumber(snapshot.totalNetWorth),
  };
}

export async function getNetWorthSnapshots(
  days?: number
): Promise<NetWorthSnapshot[]> {
  const whereClause = days
    ? {
        snapshotDate: {
          gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        },
      }
    : {};

  const snapshots = await prisma.netWorthSnapshot.findMany({
    where: whereClause,
    orderBy: { snapshotDate: "asc" },
  });

  return snapshots.map(convertSnapshot);
}

export async function getLatestSnapshot(): Promise<NetWorthSnapshot | null> {
  const latest = await prisma.netWorthSnapshot.findFirst({
    orderBy: { snapshotDate: "desc" },
  });

  return latest ? convertSnapshot(latest) : null;
}

export async function getAllSnapshots(): Promise<NetWorthSnapshot[]> {
  return getNetWorthSnapshots();
}
