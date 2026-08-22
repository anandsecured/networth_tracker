-- CreateTable
CREATE TABLE "UserProfile" (
	"id" TEXT NOT NULL PRIMARY KEY,
	"name" TEXT NOT NULL,
	"createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	"updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "InvestmentType" (
	"id" TEXT NOT NULL PRIMARY KEY,
	"userId" TEXT NOT NULL,
	"name" TEXT NOT NULL,
	"notes" TEXT,
	"active" BOOLEAN NOT NULL DEFAULT true,
	"createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	"updatedAt" DATETIME NOT NULL,
	CONSTRAINT "InvestmentType_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InvestmentEntry" (
	"id" TEXT NOT NULL PRIMARY KEY,
	"userId" TEXT NOT NULL,
	"investmentTypeId" TEXT NOT NULL,
	"name" TEXT NOT NULL,
	"currentValue" DECIMAL NOT NULL,
	"investedValue" DECIMAL,
	"notes" TEXT,
	"asOfDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	"createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	"updatedAt" DATETIME NOT NULL,
	CONSTRAINT "InvestmentEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
	CONSTRAINT "InvestmentEntry_investmentTypeId_fkey" FOREIGN KEY ("investmentTypeId") REFERENCES "InvestmentType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "InvestmentType_userId_idx" ON "InvestmentType"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "user_investment_type_name_unique" ON "InvestmentType"("userId", "name");

-- CreateIndex
CREATE INDEX "InvestmentEntry_userId_investmentTypeId_idx" ON "InvestmentEntry"("userId", "investmentTypeId");

-- CreateIndex
CREATE INDEX "InvestmentEntry_investmentTypeId_idx" ON "InvestmentEntry"("investmentTypeId");
