# Personal Net Worth Tracker

Phase 1 foundation for a personal net-worth tracking system.

Scope completed in Phase 1:

- Next.js + TypeScript + Tailwind + shadcn/ui baseline
- Prisma + SQLite schema foundation
- Demo seed flow (explicitly optional)
- Sidebar navigation and dashboard shell
- Basic financial calculation interfaces and tests
- No Excel dependencies
- No external market API calls yet

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui patterns
- Prisma ORM + SQLite
- Recharts
- Zod
- date-fns
- Vitest

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Set environment variables:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Create database schema:

```bash
npm run prisma:migrate -- --name init
```

5. Optional demo data seed (disabled by default):

```powershell
$env:SEED_DEMO_DATA="true"
npm run db:seed
```

6. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Test

```bash
npm run test
```

## Project Structure

```text
app/
	dashboard/
	mutual-funds/
	stocks/
	gold/
	emergency-fund/
	retirement/
	transactions/
	market-data/
	investment-plan/
	net-worth-history/
	settings/
components/
	dashboard/
	layout/
	ui/
lib/
	calculations/
	market-data/
	validation/
prisma/
	schema.prisma
	seed.ts
tests/
	calculations/
```

## Important Notes

- This is a clean-start system. Excel import is intentionally not implemented.
- Demo data is marked and controlled with `SEED_DEMO_DATA=true`.
- Market-data modules are placeholders in Phase 1; API integrations start in Phase 2+.
