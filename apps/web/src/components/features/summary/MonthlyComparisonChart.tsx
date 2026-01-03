"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { getMonthlyComparison } from "@/app/actions/summary";
import type { MonthlyComparison } from "@dindin/shared";

interface MonthlyComparisonChartProps {
  initialData?: MonthlyComparison | null;
}

export function MonthlyComparisonChart({ initialData }: MonthlyComparisonChartProps) {
  const [data, setData] = useState<MonthlyComparison | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    if (initialData) return;

    getMonthlyComparison(6).then((result) => {
      if (result.success && result.data) {
        setData(result.data);
      }
      setIsLoading(false);
    });
  }, [initialData]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Comparação mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.months.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Comparação mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 flex-col items-center justify-center gap-2">
            <span className="text-4xl">📊</span>
            <p className="text-sm font-medium">Sem dados para comparar</p>
            <p className="text-xs text-muted-foreground">
              Registre transações para ver a comparação
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.months.map((m) => ({
    name: m.monthName.slice(0, 3),
    Gastos: m.totalExpense / 100,
    Entradas: m.totalIncome / 100,
  }));

  const { percentageChange } = data;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Comparação mensal</CardTitle>
          <div className="flex gap-3 text-xs">
            <div className="flex items-center gap-1">
              {percentageChange.expense > 0 ? (
                <TrendingUp className="h-3 w-3 text-red-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-green-500" />
              )}
              <span className={percentageChange.expense > 0 ? "text-red-500" : "text-green-500"}>
                {percentageChange.expense > 0 ? "+" : ""}
                {percentageChange.expense}% gastos
              </span>
            </div>
            <div className="flex items-center gap-1">
              {percentageChange.income > 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              <span className={percentageChange.income > 0 ? "text-green-500" : "text-red-500"}>
                {percentageChange.income > 0 ? "+" : ""}
                {percentageChange.income}% entradas
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" />
            <YAxis
              tickFormatter={(value) => `R$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
              className="text-xs"
            />
            <Tooltip
              formatter={(value) => formatMoney((value as number) * 100)}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar dataKey="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Entradas" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
