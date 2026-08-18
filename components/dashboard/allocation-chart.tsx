"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatInr } from "@/lib/utils";

type AllocationSlice = {
  name: string;
  value: number;
  color: string;
};

export function AllocationChart({ slices }: { slices: AllocationSlice[] }) {
  return (
    <Card className="bg-gradient-to-br from-white/94 to-emerald-50/68">
      <CardHeader>
        <CardTitle className="text-emerald-950">Asset Allocation</CardTitle>
        <CardDescription className="text-emerald-900/75">Portfolio breakdown by asset class</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={slices} dataKey="value" nameKey="name" innerRadius={70} outerRadius={105} paddingAngle={3}>
                {slices.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatInr(Number(value ?? 0))} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-2">
          {slices.map((slice) => (
            <div key={slice.name} className="flex items-center justify-between rounded-lg border border-emerald-900/10 bg-white/75 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                <p className="text-sm text-emerald-950/90">{slice.name}</p>
              </div>
              <p className="text-sm font-medium text-emerald-900">{formatInr(slice.value)}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
