-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "assetType" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subCategory" TEXT,
    "symbol" TEXT,
    "schemeCode" TEXT,
    "isin" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MutualFundTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "assetId" TEXT NOT NULL,
    "transactionType" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "amount" DECIMAL NOT NULL,
    "units" DECIMAL NOT NULL,
    "nav" DECIMAL,
    "notes" TEXT,
    "importedFrom" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MutualFundTransaction_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NavPrice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schemeCode" TEXT NOT NULL,
    "nav" DECIMAL NOT NULL,
    "navDate" DATETIME NOT NULL,
    "source" TEXT NOT NULL,
    "fetchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "EmergencyFundAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "currentBalance" DECIMAL NOT NULL,
    "targetAmount" DECIMAL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "StockHolding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "symbol" TEXT NOT NULL,
    "exchange" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "assetType" TEXT NOT NULL,
    "quantity" DECIMAL NOT NULL,
    "averageCost" DECIMAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MarketPrice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "symbol" TEXT NOT NULL,
    "exchange" TEXT NOT NULL,
    "price" DECIMAL NOT NULL,
    "priceDate" DATETIME NOT NULL,
    "source" TEXT NOT NULL,
    "fetchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "GoldHolding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "description" TEXT NOT NULL,
    "form" TEXT NOT NULL,
    "grams" DECIMAL NOT NULL,
    "purity" DECIMAL NOT NULL,
    "purchasePrice" DECIMAL NOT NULL,
    "purchaseDate" DATETIME NOT NULL,
    "makingCharge" DECIMAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "GoldPrice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pricePerGram24K" DECIMAL NOT NULL,
    "priceDate" DATETIME NOT NULL,
    "source" TEXT NOT NULL,
    "fetchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "RetirementAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "currentBalance" DECIMAL NOT NULL,
    "monthlyContribution" DECIMAL,
    "annualContribution" DECIMAL,
    "lastUpdated" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "NetWorthSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "snapshotDate" DATETIME NOT NULL,
    "emergencyReserve" DECIMAL NOT NULL,
    "mutualFunds" DECIMAL NOT NULL,
    "stocks" DECIMAL NOT NULL,
    "gold" DECIMAL NOT NULL,
    "epf" DECIMAL NOT NULL,
    "ppf" DECIMAL NOT NULL,
    "nps" DECIMAL NOT NULL,
    "totalNetWorth" DECIMAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "InvestmentPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assetCategory" TEXT NOT NULL,
    "monthlyTarget" DECIMAL,
    "annualTarget" DECIMAL NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AppSetting" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "Asset_assetType_idx" ON "Asset"("assetType");

-- CreateIndex
CREATE INDEX "Asset_category_idx" ON "Asset"("category");

-- CreateIndex
CREATE INDEX "Asset_schemeCode_idx" ON "Asset"("schemeCode");

-- CreateIndex
CREATE UNIQUE INDEX "asset_type_scheme_code_unique" ON "Asset"("assetType", "schemeCode");

-- CreateIndex
CREATE INDEX "MutualFundTransaction_assetId_date_idx" ON "MutualFundTransaction"("assetId", "date");

-- CreateIndex
CREATE INDEX "MutualFundTransaction_transactionType_idx" ON "MutualFundTransaction"("transactionType");

-- CreateIndex
CREATE INDEX "NavPrice_schemeCode_navDate_idx" ON "NavPrice"("schemeCode", "navDate");

-- CreateIndex
CREATE UNIQUE INDEX "scheme_code_nav_date_unique" ON "NavPrice"("schemeCode", "navDate");

-- CreateIndex
CREATE INDEX "EmergencyFundAccount_type_idx" ON "EmergencyFundAccount"("type");

-- CreateIndex
CREATE INDEX "StockHolding_symbol_exchange_idx" ON "StockHolding"("symbol", "exchange");

-- CreateIndex
CREATE UNIQUE INDEX "symbol_exchange_unique" ON "StockHolding"("symbol", "exchange");

-- CreateIndex
CREATE INDEX "MarketPrice_symbol_exchange_priceDate_idx" ON "MarketPrice"("symbol", "exchange", "priceDate");

-- CreateIndex
CREATE UNIQUE INDEX "symbol_exchange_price_date_unique" ON "MarketPrice"("symbol", "exchange", "priceDate");

-- CreateIndex
CREATE UNIQUE INDEX "gold_price_date_unique" ON "GoldPrice"("priceDate");

-- CreateIndex
CREATE UNIQUE INDEX "retirement_name_type_unique" ON "RetirementAccount"("name", "type");

-- CreateIndex
CREATE UNIQUE INDEX "snapshot_date_unique" ON "NetWorthSnapshot"("snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "AppSetting_key_key" ON "AppSetting"("key");
