import { prisma } from "@/lib/prisma";
import { getDashboardData } from "@/lib/services/dashboard";

export type BackupData = {
  timestamp: string;
  dashboard: Awaited<ReturnType<typeof getDashboardData>>;
  assets: any[];
  mutualFundTransactions: any[];
  navPrices: any[];
  emergencyFundAccounts: any[];
  stockHoldings: any[];
  marketPrices: any[];
  goldHoldings: any[];
  goldPrices: any[];
  retirementAccounts: any[];
  netWorthSnapshots: any[];
  investmentPlans: any[];
  appSettings: any[];
};

export async function createBackup(): Promise<BackupData> {
  const [
    dashboard,
    assets,
    mutualFundTransactions,
    navPrices,
    emergencyFundAccounts,
    stockHoldings,
    marketPrices,
    goldHoldings,
    goldPrices,
    retirementAccounts,
    netWorthSnapshots,
    investmentPlans,
    appSettings,
  ] = await Promise.all([
    getDashboardData(),
    prisma.asset.findMany(),
    prisma.mutualFundTransaction.findMany(),
    prisma.navPrice.findMany(),
    prisma.emergencyFundAccount.findMany(),
    prisma.stockHolding.findMany(),
    prisma.marketPrice.findMany(),
    prisma.goldHolding.findMany(),
    prisma.goldPrice.findMany(),
    prisma.retirementAccount.findMany(),
    prisma.netWorthSnapshot.findMany(),
    prisma.investmentPlan.findMany(),
    prisma.appSetting.findMany(),
  ]);

  return {
    timestamp: new Date().toISOString(),
    dashboard,
    assets,
    mutualFundTransactions,
    navPrices,
    emergencyFundAccounts,
    stockHoldings,
    marketPrices,
    goldHoldings,
    goldPrices,
    retirementAccounts,
    netWorthSnapshots,
    investmentPlans,
    appSettings,
  };
}

export async function exportAsJSON(): Promise<string> {
  const backup = await createBackup();
  return JSON.stringify(backup, null, 2);
}

export function exportAsCSV(backup: BackupData): {
  filename: string;
  content: string;
}[] {
  const exports: { filename: string; content: string }[] = [];

  // Mutual Fund Transactions
  if (backup.mutualFundTransactions.length > 0) {
    const headers = [
      "ID",
      "Date",
      "Fund Name",
      "Transaction Type",
      "Platform",
      "Amount",
      "Units",
      "NAV",
      "Notes",
    ];
    const rows = backup.mutualFundTransactions.map((tx) => [
      tx.id,
      tx.date?.toISOString?.() || tx.date,
      tx.fundName || "",
      tx.transactionType,
      tx.platform || "",
      tx.amount || "",
      tx.units || "",
      tx.nav || "",
      tx.notes || "",
    ]);
    exports.push({
      filename: "mutual-fund-transactions.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  // Stock Holdings
  if (backup.stockHoldings.length > 0) {
    const headers = ["ID", "Symbol", "Exchange", "Company Name", "Asset Type", "Quantity", "Average Cost", "Notes"];
    const rows = backup.stockHoldings.map((holding) => [
      holding.id,
      holding.symbol,
      holding.exchange,
      holding.companyName,
      holding.assetType,
      holding.quantity || "",
      holding.averageCost || "",
      holding.notes || "",
    ]);
    exports.push({
      filename: "stock-holdings.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  // Gold Holdings
  if (backup.goldHoldings.length > 0) {
    const headers = ["ID", "Description", "Form", "Grams", "Purity", "Purchase Price", "Purchase Date", "Making Charge"];
    const rows = backup.goldHoldings.map((holding) => [
      holding.id,
      holding.description,
      holding.form,
      holding.grams || "",
      holding.purity || "",
      holding.purchasePrice || "",
      holding.purchaseDate?.toISOString?.() || holding.purchaseDate,
      holding.makingCharge || "",
    ]);
    exports.push({
      filename: "gold-holdings.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  // Emergency Fund Accounts
  if (backup.emergencyFundAccounts.length > 0) {
    const headers = ["ID", "Name", "Type", "Current Balance", "Target Amount", "Active"];
    const rows = backup.emergencyFundAccounts.map((account) => [
      account.id,
      account.name,
      account.type,
      account.currentBalance || "",
      account.targetAmount || "",
      account.active ? "Yes" : "No",
    ]);
    exports.push({
      filename: "emergency-fund-accounts.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  // Retirement Accounts
  if (backup.retirementAccounts.length > 0) {
    const headers = ["ID", "Name", "Type", "Current Balance", "Monthly Contribution", "Annual Contribution", "Last Updated"];
    const rows = backup.retirementAccounts.map((account) => [
      account.id,
      account.name,
      account.type,
      account.currentBalance || "",
      account.monthlyContribution || "",
      account.annualContribution || "",
      account.lastUpdated?.toISOString?.() || account.lastUpdated,
    ]);
    exports.push({
      filename: "retirement-accounts.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  // Net Worth Snapshots
  if (backup.netWorthSnapshots.length > 0) {
    const headers = [
      "ID",
      "Snapshot Date",
      "Emergency Reserve",
      "Mutual Funds",
      "Stocks",
      "Gold",
      "EPF",
      "PPF",
      "NPS",
      "Total Net Worth",
    ];
    const rows = backup.netWorthSnapshots.map((snapshot) => [
      snapshot.id,
      snapshot.snapshotDate?.toISOString?.() || snapshot.snapshotDate,
      snapshot.emergencyReserve || "",
      snapshot.mutualFunds || "",
      snapshot.stocks || "",
      snapshot.gold || "",
      snapshot.epf || "",
      snapshot.ppf || "",
      snapshot.nps || "",
      snapshot.totalNetWorth || "",
    ]);
    exports.push({
      filename: "net-worth-snapshots.csv",
      content: [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n"),
    });
  }

  return exports;
}
