"use client";

import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/format";
import { getSpendingTrend } from "@/app/actions/summary";
import type { SpendingTrend } from "@dindin/shared";

interface SpendingTrendChartProps {
  initialData?: SpendingTrend | null;
  days?: number;
}

export function SpendingTrendChart({ initialData, days = 30 }: SpendingTrendChartProps) {
  const [data, setData] = useState<SpendingTrend | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    if (initialData) return;

    getSpendingTrend(days).then((result) => {
      if (result.success && result.data) {
        setData(result.data);
      }
      setIsLoading(false);
    });
  }, [initialData, days]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evolução dos gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evolução dos gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 flex-col items-center justify-center gap-2">
            <span className="text-4xl">📈</span>
            <p className="text-sm font-medium">Sem dados de evolução</p>
            <p className="text-xs text-muted-foreground">
              Registre transações para ver o gráfico
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Formata os dados para o gráfico (mostra apenas alguns pontos para legibilidade)
  const chartData = data.data.map((point) => {
    const date = new Date(point.date);
    return {
      date: `${date.getDate()}/${date.getMonth() + 1}`,
      Gastos: point.cumulativeExpense / 100,
      Entradas: point.cumulativeIncome / 100,
    };
  });

  // Mostra apenas alguns pontos para não poluir o gráfico
  const step = Math.ceil(chartData.length / 10);
  const filteredData = chartData.filter((_, i) => i % step === 0 || i === chartData.length - 1);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Evolução dos gastos</CardTitle>
        <p className="text-xs text-muted-foreground">
          Acumulado dos últimos {days} dias
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={filteredData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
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
            <Line
              type="monotone"
              dataKey="Gastos"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ fill: "#ef4444", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="Entradas"
              stroke="#22c55e"
              strokeWidth={2}
              dot={{ fill: "#22c55e", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
