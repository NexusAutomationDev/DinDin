"use client";

import type { IncomeSummary } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const TYPE_LABELS: Record<string, string> = {
  salary: "Salário",
  freelance: "Freelance",
  dividends: "Dividendos",
  rent: "Aluguel",
  pension: "Pensão",
  business: "Negócio",
  other: "Outro",
};

const TYPE_COLORS: Record<string, string> = {
  salary: "bg-blue-500",
  freelance: "bg-purple-500",
  dividends: "bg-green-500",
  rent: "bg-orange-500",
  pension: "bg-yellow-500",
  business: "bg-pink-500",
  other: "bg-slate-400",
};

interface Props {
  summary: IncomeSummary;
}

export function IncomeSummaryCard({ summary }: Props) {
  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-muted/50 p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">Renda mensal</p>
          <p className="font-bold text-sm">{formatMoney(summary.totalMonthlyIncome)}</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">Gastos médios</p>
          <p className="font-bold text-sm">{formatMoney(summary.avgMonthlyExpenses)}</p>
        </div>
        <div
          className={`rounded-xl p-3 text-center ${
            summary.savingsRate >= 20
              ? "bg-green-50 dark:bg-green-950/30"
              : "bg-orange-50 dark:bg-orange-950/30"
          }`}
        >
          <p className="text-xs text-muted-foreground mb-1">Taxa de poupança</p>
          <p
            className={`font-bold text-sm ${
              summary.savingsRate >= 20 ? "text-green-600" : "text-orange-600"
            }`}
          >
            {summary.savingsRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {summary.totalGoalAmount > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Meta de renda</span>
            <span>
              {formatMoney(summary.totalMonthlyIncome)} / {formatMoney(summary.totalGoalAmount)}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${Math.min(100, summary.progressToGoal)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">
            {summary.progressToGoal.toFixed(0)}% da meta
          </p>
        </div>
      )}

      {summary.byType.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Por tipo</p>
          {summary.byType.map((item) => (
            <div key={item.type} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{TYPE_LABELS[item.type] ?? item.type}</span>
                <span className="text-muted-foreground">
                  {formatMoney(item.amount)} ({item.percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${TYPE_COLORS[item.type] ?? "bg-primary"}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
