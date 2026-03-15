"use client";

import { useState, useEffect, useCallback } from "react";
import { NetWorthCard } from "@/components/features/financial-health/NetWorthCard";
import { HealthScoreWidget } from "@/components/features/financial-health/HealthScoreWidget";
import { getNetWorth, getFinancialHealthScore } from "@/app/actions/financial-health";
import type { NetWorth, FinancialHealthScore } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function NetWorthPage() {
  const [netWorth, setNetWorth] = useState<NetWorth | null>(null);
  const [score, setScore] = useState<FinancialHealthScore | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    const [nw, sc] = await Promise.all([getNetWorth(), getFinancialHealthScore()]);
    if (nw.success && nw.data) setNetWorth(nw.data);
    if (sc.success && sc.data) setScore(sc.data);
    setIsLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Patrimônio 🧮</h1>
        <p className="text-sm text-muted-foreground">
          Visão completa da sua situação financeira
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-48 rounded-2xl bg-muted animate-pulse" />
          <div className="h-40 rounded-2xl bg-muted animate-pulse" />
        </div>
      ) : (
        <div className="space-y-4">
          {score && <HealthScoreWidget score={score} />}
          {netWorth && <NetWorthCard netWorth={netWorth} />}

          {netWorth && (
            <div className="rounded-2xl border bg-card p-5 space-y-3">
              <p className="text-sm font-semibold">💡 Entenda seu patrimônio</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Seu <strong>patrimônio líquido</strong> é a diferença entre tudo que você possui
                (investimentos + metas) e tudo que deve (dívidas). Um número positivo significa
                que você tem mais ativos do que passivos.
              </p>
              {netWorth.netWorth < 0 && (
                <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 p-3">
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    ⚠️ Seu patrimônio está negativo. Priorize quitar as dívidas antes de investir
                    para maximizar seu retorno financeiro.
                  </p>
                </div>
              )}
              {netWorth.netWorth > 0 && netWorth.breakdown.debts > 0 && (
                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-3">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    💡 Você tem {formatMoney(netWorth.breakdown.debts)} em dívidas. Avalie se vale
                    a pena quitá-las antes de novos aportes — depende da taxa de juros vs.
                    rentabilidade dos investimentos.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
