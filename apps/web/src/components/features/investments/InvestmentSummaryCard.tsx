"use client";

import { InvestmentSummary } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const TYPE_LABELS: Record<string, string> = {
  poupanca: "Poupança",
  cdb: "CDB",
  lci_lca: "LCI/LCA",
  tesouro_direto: "Tesouro Direto",
  acoes: "Ações",
  fii: "FIIs",
  crypto: "Cripto",
  previdencia: "Previdência",
  outro: "Outro",
};

const TYPE_COLORS: Record<string, string> = {
  poupanca: "bg-blue-400",
  cdb: "bg-green-500",
  lci_lca: "bg-teal-500",
  tesouro_direto: "bg-yellow-500",
  acoes: "bg-purple-500",
  fii: "bg-orange-500",
  crypto: "bg-pink-500",
  previdencia: "bg-indigo-500",
  outro: "bg-gray-400",
};

interface Props {
  summary: InvestmentSummary;
}

export function InvestmentSummaryCard({ summary }: Props) {
  const isPositive = summary.totalGain >= 0;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <h3 className="font-semibold text-base">Resumo da Carteira</h3>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-muted/50 rounded-xl p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">Total Investido</p>
          <p className="font-bold text-sm">{formatMoney(summary.totalInvested)}</p>
        </div>
        <div className="bg-muted/50 rounded-xl p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">Valor Atual</p>
          <p className="font-bold text-sm">{formatMoney(summary.totalCurrentValue)}</p>
        </div>
        <div
          className={`rounded-xl p-3 text-center ${isPositive ? "bg-green-50 dark:bg-green-950/30" : "bg-red-50 dark:bg-red-950/30"}`}
        >
          <p className="text-xs text-muted-foreground mb-1">Rendimento</p>
          <p className={`font-bold text-sm ${isPositive ? "text-green-600" : "text-red-500"}`}>
            {isPositive ? "+" : ""}
            {formatMoney(summary.totalGain)}
          </p>
          <p className={`text-xs ${isPositive ? "text-green-500" : "text-red-400"}`}>
            {isPositive ? "+" : ""}
            {summary.gainPercentage.toFixed(2)}%
          </p>
        </div>
      </div>

      {summary.byType.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Alocação por tipo</p>
          {summary.byType.map(({ type, amount, percentage }) => (
            <div key={type} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{TYPE_LABELS[type] ?? type}</span>
                <span className="text-muted-foreground">
                  {formatMoney(amount)} · {percentage}%
                </span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${TYPE_COLORS[type] ?? "bg-gray-400"}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
