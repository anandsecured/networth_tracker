import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const shouldSeed = process.env.SEED_DEMO_DATA === "true";

  if (!shouldSeed) {
    console.log("Skipping demo seed. Set SEED_DEMO_DATA=true to insert demo records.");
    return;
  }

  await prisma.asset.createMany({
    data: [
      {
        name: "Parag Parikh Flexi Cap Fund Direct Growth",
        assetType: "MUTUAL_FUND",
        category: "INVESTMENT",
        schemeCode: "122639",
        isin: "INF879O01027",
      },
      {
        name: "Invesco India Arbitrage Fund Direct Growth",
        assetType: "MUTUAL_FUND",
        category: "EMERGENCY_RESERVE",
        schemeCode: "120401",
        isin: "INF205K01AQ3",
      },
    ],
  });

  const parag = await prisma.asset.findFirstOrThrow({
    where: { schemeCode: "122639" },
  });

  const invesco = await prisma.asset.findFirstOrThrow({
    where: { schemeCode: "120401" },
  });

  await prisma.mutualFundTransaction.createMany({
    data: [
      {
        date: new Date("2026-04-05"),
        assetId: parag.id,
        transactionType: "BUY",
        platform: "Groww",
        amount: 250000,
        units: 4120,
        nav: 60.67,
        notes: "DEMO DATA",
        importedFrom: "demo-seed",
      },
      {
        date: new Date("2026-05-05"),
        assetId: invesco.id,
        transactionType: "BUY",
        platform: "Direct AMC",
        amount: 300000,
        units: 14495,
        nav: 20.69,
        notes: "DEMO DATA",
        importedFrom: "demo-seed",
      },
    ],
  });

  await prisma.navPrice.createMany({
    data: [
      {
        schemeCode: "122639",
        nav: 68.24,
        navDate: new Date("2026-08-14"),
        source: "AMFI_DEMO",
      },
      {
        schemeCode: "120401",
        nav: 20.69,
        navDate: new Date("2026-08-14"),
        source: "AMFI_DEMO",
      },
    ],
  });

  await prisma.emergencyFundAccount.createMany({
    data: [
      {
        name: "Primary Savings Account",
        type: "BANK",
        currentBalance: 15000,
        targetAmount: 500000,
      },
    ],
  });

  await prisma.retirementAccount.createMany({
    data: [
      {
        name: "Employee Provident Fund",
        type: "EPF",
        currentBalance: 260000,
        monthlyContribution: 12500,
        annualContribution: 150000,
        lastUpdated: new Date("2026-08-16"),
      },
      {
        name: "Public Provident Fund",
        type: "PPF",
        currentBalance: 110000,
        annualContribution: 120000,
        lastUpdated: new Date("2026-08-16"),
      },
      {
        name: "National Pension System",
        type: "NPS",
        currentBalance: 95000,
        annualContribution: 50000,
        lastUpdated: new Date("2026-08-16"),
      },
    ],
  });

  await prisma.appSetting.createMany({
    data: [
      { key: "currency", value: "INR" },
      { key: "essential_monthly_expenses", value: "62500" },
      { key: "emergency_target", value: "500000" },
      { key: "seed_data_notice", value: "DEMO DATA ENABLED" },
    ],
  });

  console.log("Demo seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
