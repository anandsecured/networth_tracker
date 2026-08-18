"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function downloadBackup() {
  try {
    const response = await fetch("/api/backup/export?format=json");
    if (!response.ok) throw new Error("Backup failed");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    alert(`Backup failed: ${String(error)}`);
  }
}

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600 mt-1">Manage app configuration and data</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data & Backup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium text-slate-900 mb-2">Export Backup</h3>
            <p className="text-sm text-slate-600 mb-3">
              Download a complete backup of your portfolio data in JSON format.
            </p>
            <Button onClick={downloadBackup}>Download Backup (JSON)</Button>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="font-medium text-slate-900 mb-2">About This App</h3>
            <p className="text-sm text-slate-600 mb-2">
              Personal Net Worth Tracker v1.0
            </p>
            <p className="text-xs text-slate-500">
              This application helps you track your personal net worth including mutual funds, stocks, gold, emergency fund, and retirement accounts.
              All data is stored locally and never shared with external services.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Application Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Framework:</span>
            <span className="font-medium text-slate-900">Next.js 16 + React</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Database:</span>
            <span className="font-medium text-slate-900">SQLite + Prisma</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">UI Components:</span>
            <span className="font-medium text-slate-900">shadcn/ui + Tailwind CSS</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Charts:</span>
            <span className="font-medium text-slate-900">Recharts</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
