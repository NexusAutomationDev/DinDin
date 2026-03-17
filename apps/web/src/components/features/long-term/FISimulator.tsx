"use client";

import type { FinancialIndependenceSimulation } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface Props {
  simulation: FinancialIndependenceSimulation | null;
}

export function FISimulator({ simulation }: Props) {
  if (!simulation) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-4xl mb-3">🔄</p>
        <p>Carregando simulação...</p>
      </div>
    );
  }

  const pct = simulation.requiredPatrimony > 0
    ? Math.min(100, Math.round((simulation.currentPatrimony / simulation.requiredPatrimony) * 100))
    : 0;

  const barColor = pct >= 100 ? "bg-green-500" : pct >= 50 ? "bg-blue-500" : "bg-orange-500";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 border p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏝️</span>
          <div>
            <p className="font-bold text-lg">Independência Financeira</p>
            <p className="text-xs text-muted-foreground">Regra dos 25x • Taxa de retirada 4%</p>
          </div>
        </div>

        {simulation.isAchieved ? (
          <div className="rounded-xl bg-green-100 dark:bg-green-900/30 p-4 text-center">
            <p className="text-3xl font-bold text-green-600">🎉 Conquistada!</p>
            <p className="text-sm text-muted-foreground mt-1">
              Você já tem patrimônio suficiente para a IF
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{pct}% do caminho</span>
                <span className="text-muted-foreground">
                  {formatMoney(simulation.currentPatrimony)} / {formatMoney(simulation.requiredPatrimony)}
                </span>
              </div>
              <div className="h-3 bg-white/60 dark:bg-black/20 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="text-center py-2">
              <p className="text-4xl font-bold text-indigo-600">
                {simulation.yearsToFI > 0 ? `${simulation.yearsToFI} anos` : "—"}
              </p>
              <p className="text-sm text-muted-foreground">estimativa para IF</p>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-xs text-muted-foreground mb-1">Gastos mensais (média)</p>
          <p className="font-bold">{formatMoney(simulation.currentMonthlyExpenses)}</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-xs text-muted-foreground mb-1">Patrimônio necessário</p>
          <p className="font-bold">{formatMoney(simulation.requiredPatrimony)}</p>
          <p className="text-xs text-muted-foreground">25× gastos anuais</p>
        </div>
      </div>

      <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-3 text-xs text-indigo-700 dark:text-indigo-300">
        💡 <strong>Regra dos 25x:</strong> acumule 25 vezes seus gastos anuais. Com esse
        patrimônio, você pode retirar 4% ao ano indefinidamente — isso é a Independência Financeira.
      </div>
    </div>
  );
}
