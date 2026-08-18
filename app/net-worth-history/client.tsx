"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createNetWorthSnapshot } from "@/lib/services/net-worth-history";
import { formatInr } from "@/lib/utils";

export interface NetWorthSnapshot {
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
}

async function takeSnapshot() {
  await createNetWorthSnapshot();
  window.location.reload();
}

interface NetWorthHistoryPageProps {
  snapshots: NetWorthSnapshot[];
}

export function NetWorthHistoryChart({ snapshots }: NetWorthHistoryPageProps) {
  const data = snapshots.map((snapshot) => ({
    date: (snapshot.snapshotDate instanceof Date ? snapshot.snapshotDate : new Date(snapshot.snapshotDate)).toLocaleDateString("en-IN"),
    timestamp: (snapshot.snapshotDate instanceof Date ? snapshot.snapshotDate : new Date(snapshot.snapshotDate)).getTime(),
    totalNetWorth: snapshot.totalNetWorth,
    emergencyReserve: snapshot.emergencyReserve,
    mutualFunds: snapshot.mutualFunds,
    stocks: snapshot.stocks,
    gold: snapshot.gold,
    epf: snapshot.epf,
    ppf: snapshot.ppf,
    nps: snapshot.nps,
  }));

  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const previousSnapshot = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;

  const change =
    latestSnapshot && previousSnapshot
      ? latestSnapshot.totalNetWorth - previousSnapshot.totalNetWorth
      : 0;
  const changePct =
    previousSnapshot && previousSnapshot.totalNetWorth > 0
      ? (change / previousSnapshot.totalNetWorth) * 100
      : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Net Worth History</h1>
          <p className="text-sm text-slate-600 mt-1">Track your portfolio growth over time</p>
        </div>
        <Button onClick={takeSnapshot} type="button">
          Take Snapshot Now
        </Button>
      </div>

      {latestSnapshot && (
        <Card>
          <CardHeader>
            <CardTitle>Latest Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-slate-600">Total Net Worth</p>
              <p className="text-2xl font-semibold text-slate-900">
                {formatInr(latestSnapshot.totalNetWorth)}
              </p>
              {change !== 0 && (
                <p
                  className={`text-sm mt-1 ${
                    change > 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {change > 0 ? "+" : ""}
                  {formatInr(change)} ({changePct.toFixed(2)}%)
                </p>
              )}
              <p className="text-xs text-slate-500 mt-1">
                {(latestSnapshot.snapshotDate instanceof Date ? latestSnapshot.snapshotDate : new Date(latestSnapshot.snapshotDate)).toLocaleDateString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Emergency Reserve</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatInr(latestSnapshot.emergencyReserve)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Mutual Funds</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatInr(latestSnapshot.mutualFunds)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Stocks + Gold</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatInr(latestSnapshot.stocks + latestSnapshot.gold)}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Net Worth Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                  }}
                  formatter={(value: any) => formatInr(typeof value === "number" ? value : 0)}
                  labelStyle={{ color: "#000" }}
                />
                <Area
                  type="monotone"
                  dataKey="totalNetWorth"
                  stroke="#2563eb"
                  fillOpacity={1}
                  fill="url(#colorNetWorth)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-8 text-slate-500">
              No snapshots yet. Take your first snapshot to start tracking.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Allocation History</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                  }}
                  formatter={(value: any) => formatInr(typeof value === "number" ? value : 0)}
                  labelStyle={{ color: "#000" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="emergencyReserve"
                  stroke="#f97316"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="mutualFunds"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="stocks"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                />
                <Line type="monotone" dataKey="gold" stroke="#eab308" strokeWidth={2} />
                <Line type="monotone" dataKey="epf" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-8 text-slate-500">No snapshots yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Snapshot History</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Total Net Worth</th>
                <th className="py-2 pr-3">Emergency</th>
                <th className="py-2 pr-3">Mutual Funds</th>
                <th className="py-2 pr-3">Stocks</th>
                <th className="py-2 pr-3">Gold</th>
                <th className="py-2 pr-3">EPF</th>
                <th className="py-2 pr-3">PPF</th>
                <th className="py-2">NPS</th>
              </tr>
            </thead>
            <tbody>
              {snapshots.map((snapshot) => (
                <tr key={snapshot.id} className="border-b border-slate-100">
                  <td className="py-3 pr-3 font-medium text-slate-900">
                    {(snapshot.snapshotDate instanceof Date ? snapshot.snapshotDate : new Date(snapshot.snapshotDate)).toLocaleDateString("en-IN")}
                  </td>
                  <td className="py-3 pr-3 font-semibold text-slate-900">
                    {formatInr(snapshot.totalNetWorth)}
                  </td>
                  <td className="py-3 pr-3">{formatInr(snapshot.emergencyReserve)}</td>
                  <td className="py-3 pr-3">{formatInr(snapshot.mutualFunds)}</td>
                  <td className="py-3 pr-3">{formatInr(snapshot.stocks)}</td>
                  <td className="py-3 pr-3">{formatInr(snapshot.gold)}</td>
                  <td className="py-3 pr-3">{formatInr(snapshot.epf)}</td>
                  <td className="py-3 pr-3">{formatInr(snapshot.ppf)}</td>
                  <td className="py-3">{formatInr(snapshot.nps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
