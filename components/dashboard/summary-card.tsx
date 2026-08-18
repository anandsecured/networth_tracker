import { TrendingDown, TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatInr } from "@/lib/utils";

export function SummaryCard({
  title,
  value,
  description,
  trend,
}: {
  title: string;
  value: number;
  description: string;
  trend?: number;
}) {
  const hasTrend = typeof trend === "number";

  return (
    <Card className="bg-gradient-to-br from-white/96 to-emerald-50/75">
      <CardHeader>
        <CardDescription className="text-emerald-900/80">{title}</CardDescription>
        <CardTitle className="text-2xl text-emerald-950">{formatInr(value)}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-emerald-900/75">{description}</p>
        {hasTrend ? (
          <p className="mt-2 flex items-center gap-1 text-sm font-medium">
            {trend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
            <span className={trend >= 0 ? "text-emerald-700" : "text-red-700"}>
              {formatInr(Math.abs(trend))}
            </span>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
