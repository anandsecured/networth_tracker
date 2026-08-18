"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Landmark, ShieldCheck, WalletCards } from "lucide-react";

import { cn } from "@/lib/utils";

const navSections = [
  {
    title: "Main",
    items: [{ label: "Dashboard", href: "/dashboard" }],
  },
  {
    title: "Portfolio",
    items: [
      { label: "Mutual Funds", href: "/mutual-funds" },
      { label: "Stocks & ETFs", href: "/stocks" },
      { label: "Gold", href: "/gold" },
    ],
  },
  {
    title: "Cash & Safety",
    items: [{ label: "Emergency Fund", href: "/emergency-fund" }],
  },
  {
    title: "Retirement",
    items: [{ label: "EPF / PPF / NPS", href: "/retirement" }],
  },
  {
    title: "Planning",
    items: [
      { label: "Investment Plan", href: "/investment-plan" },
      { label: "Net Worth History", href: "/net-worth-history" },
    ],
  },
  {
    title: "Data",
    items: [
      { label: "Transactions", href: "/transactions" },
      { label: "Market Data", href: "/market-data" },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/settings" }],
  },
] as const;

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-100/55 via-lime-50/75 to-teal-100/45 text-foreground">
      <div className="mx-auto grid min-h-screen w-full max-w-[1400px] grid-cols-1 lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-emerald-900/10 bg-gradient-to-b from-white/92 to-emerald-50/78 p-5 backdrop-blur-lg">
          <Link href="/dashboard" className="mb-8 flex items-center gap-3 rounded-lg px-2 py-1">
            <div className="rounded-lg bg-gradient-to-br from-emerald-700 to-green-900 p-2 text-emerald-50 shadow-md shadow-emerald-900/20">
              <WalletCards className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Personal Finance</p>
              <p className="font-semibold tracking-tight text-emerald-950">Net Worth Tracker</p>
            </div>
          </Link>

          <div className="space-y-5">
            {navSections.map((section) => (
              <nav key={section.title}>
                <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  {section.title}
                </p>
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            "block rounded-md px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-gradient-to-r from-emerald-700 to-green-900 text-emerald-50 shadow-sm"
                              : "text-slate-700 hover:bg-emerald-100/70 hover:text-emerald-900"
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-8 rounded-lg border border-dashed border-emerald-700/30 bg-gradient-to-br from-emerald-100 to-lime-100 p-3 text-xs text-emerald-950">
            <p className="mb-1 flex items-center gap-2 font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              Phase 1 Foundation
            </p>
            <p>
              Market APIs are intentionally disabled. Values shown on the dashboard are demo data.
            </p>
          </div>
        </aside>

        <main className="p-4 sm:p-6 lg:p-8">
          <header className="mb-6 flex items-center justify-between rounded-xl border border-emerald-900/10 bg-gradient-to-r from-white/88 to-emerald-50/75 px-4 py-3 backdrop-blur">
            <div>
              <p className="text-sm text-muted-foreground">Source of truth</p>
              <h1 className="text-lg font-semibold tracking-tight text-emerald-950">Personal Net Worth Tracker</h1>
            </div>
            <div className="hidden items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-100 to-lime-100 px-3 py-2 text-xs text-emerald-900 sm:flex">
              <Landmark className="h-3.5 w-3.5" />
              Single-user local mode
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
