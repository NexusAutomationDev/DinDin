"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { formatMoney } from "@/lib/format";
import type { CategorySummary } from "@dindin/shared";

interface DonutChartProps {
  data: CategorySummary[];
}

export function DonutChart({ data }: DonutChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <span className="text-5xl">🍩</span>
        <p className="text-sm font-medium">Sem gastos para exibir</p>
        <p className="text-xs text-muted-foreground">
          O gráfico aparecerá quando você tiver gastos
        </p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: `${item.category.emoji} ${item.category.name}`,
    value: item.total,
    color: item.category.color,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => formatMoney(value as number)}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend
          layout="horizontal"
          align="center"
          verticalAlign="bottom"
          formatter={(value) => <span className="text-sm">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
