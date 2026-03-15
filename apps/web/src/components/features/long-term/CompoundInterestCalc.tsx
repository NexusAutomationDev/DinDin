"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calcCompoundInterest } from "@/app/actions/long-term";
import type { CompoundInterestProjection } from "@dindin/shared";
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

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatMoneyShort(cents: number) {
  const value = cents / 100;
  if (value >= 1_000_000) return `R$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$${(value / 1_000).toFixed(0)}k`;
  return `R$${value.toFixed(0)}`;
}

export function CompoundInterestCalc() {
  const [initialAmount, setInitialAmount] = useState("1000");
  const [monthlyContribution, setMonthlyContribution] = useState("500");
  const [annualRate, setAnnualRate] = useState("10");
  const [years, setYears] = useState("20");
  const [projection, setProjection] = useState<CompoundInterestProjection | null>(null);
  const [isCalc, setIsCalc] = useState(false);

  async function handleCalc() {
    setIsCalc(true);
    const result = await calcCompoundInterest({
      initialAmount: Math.round(parseFloat(initialAmount.replace(",", ".")) * 100),
      monthlyContribution: Math.round(parseFloat(monthlyContribution.replace(",", ".")) * 100),
      annualRate: parseFloat(annualRate),
      years: parseInt(years),
    });
    if (result.success && result.data) setProjection(result.data);
    setIsCalc(false);
  }

  const chartData = projection?.yearlyBreakdown.map((item) => ({
    ano: `Ano ${item.year}`,
    Total: item.amount / 100,
    Aportado: item.contributed / 100,
    Juros: (item.amount - item.contributed) / 100,
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Valor inicial (R$)</Label>
          <Input value={initialAmount} onChange={(e) => setInitialAmount(e.target.value)} placeholder="1000" />
        </div>
        <div className="space-y-2">
          <Label>Aporte mensal (R$)</Label>
          <Input value={monthlyContribution} onChange={(e) => setMonthlyContribution(e.target.value)} placeholder="500" />
        </div>
        <div className="space-y-2">
          <Label>Taxa anual (%)</Label>
          <Input type="number" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} step="0.5" />
        </div>
        <div className="space-y-2">
          <Label>Prazo (anos)</Label>
          <Input type="number" value={years} onChange={(e) => setYears(e.target.value)} min={1} max={50} />
        </div>
      </div>

      <Button onClick={handleCalc} disabled={isCalc} className="w-full">
        {isCalc ? "Calculando..." : "📊 Calcular"}
      </Button>

      {projection && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Valor Final</p>
              <p className="font-bold text-sm">{formatMoney(projection.finalAmount)}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Aportado</p>
              <p className="font-bold text-sm">{formatMoney(projection.totalContributed)}</p>
            </div>
            <div className="rounded-xl bg-green-50 dark:bg-green-950/30 p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Juros ganhos</p>
              <p className="font-bold text-sm text-green-600">{formatMoney(projection.totalInterest)}</p>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="ano"
                  tick={{ fontSize: 10 }}
                  interval={Math.floor((chartData?.length ?? 1) / 5)}
                />
                <YAxis tickFormatter={formatMoneyShort} tick={{ fontSize: 10 }} width={60} />
                <Tooltip
                  formatter={(value) => formatMoney((value as number) * 100)}
                  labelFormatter={(label) => label}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="Total" stroke="#6366f1" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Aportado" stroke="#94a3b8" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl bg-green-50 dark:bg-green-950/30 p-3 text-xs text-green-700 dark:text-green-300">
            🌱 Os juros compostos geraram <strong>{formatMoney(projection.totalInterest)}</strong> —{" "}
            {projection.totalContributed > 0
              ? Math.round((projection.totalInterest / projection.totalContributed) * 100)
              : 0}% a mais do
            que você aportou. É o poder do tempo!
          </div>
        </div>
      )}
    </div>
  );
}
