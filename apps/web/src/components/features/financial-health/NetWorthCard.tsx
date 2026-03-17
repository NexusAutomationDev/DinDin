"use client";

import { NetWorth } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface Props {
  netWorth: NetWorth;
}

export function NetWorthCard({ netWorth }: Props) {
  const isPositive = netWorth.netWorth >= 0;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Patrimônio Líquido</p>
        <span className="text-lg">🧮</span>
      </div>

      <div className="text-center py-2">
        <p className="text-xs text-muted-foreground mb-1">Ativos − Passivos</p>
        <p
          className={`text-3xl font-bold ${isPositive ? "text-green-600" : "text-red-500"}`}
        >
          {formatMoney(netWorth.netWorth)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 dark:bg-green-950/30 rounded-xl p-3">
          <p className="text-xs text-muted-foreground mb-1">✅ Ativos</p>
          <p className="font-bold text-sm text-green-700 dark:text-green-400">
            {formatMoney(netWorth.assets)}
          </p>
          <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
            <p>📈 Invest.: {formatMoney(netWorth.breakdown.investments)}</p>
            <p>🎯 Metas: {formatMoney(netWorth.breakdown.goals)}</p>
          </div>
        </div>
        <div className="bg-red-50 dark:bg-red-950/30 rounded-xl p-3">
          <p className="text-xs text-muted-foreground mb-1">❌ Passivos</p>
          <p className="font-bold text-sm text-red-600 dark:text-red-400">
            {formatMoney(netWorth.liabilities)}
          </p>
          <div className="text-xs text-muted-foreground mt-1">
            <p>💳 Dívidas: {formatMoney(netWorth.breakdown.debts)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
