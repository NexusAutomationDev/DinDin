"use client";

import { useState } from "react";
import { EmergencyFundStatus } from "@dindin/shared";
import { Button } from "@/components/ui/button";
import { setupEmergencyFund } from "@/app/actions/emergency-fund";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface Props {
  status: EmergencyFundStatus;
  onSuccess: () => void;
}

export function EmergencyFundCard({ status, onSuccess }: Props) {
  const [isSetting, setIsSetting] = useState(false);

  const barColor =
    status.percentage >= 100
      ? "bg-green-500"
      : status.percentage >= 50
        ? "bg-blue-500"
        : "bg-orange-500";

  const coverageText =
    status.monthsCovered >= 6
      ? "✅ Fundo completo!"
      : `${status.monthsCovered.toFixed(1)} de ${status.targetMonths} meses`;

  async function handleSetup() {
    setIsSetting(true);
    await setupEmergencyFund();
    setIsSetting(false);
    onSuccess();
  }

  return (
    <div className="rounded-2xl border bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-5 space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🛡️</span>
        <div>
          <p className="font-semibold text-sm">Fundo de Emergência</p>
          <p className="text-xs text-muted-foreground">
            Proteção para {status.targetMonths} meses de gastos
          </p>
        </div>
      </div>

      {status.goalId ? (
        <>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium">{coverageText}</span>
              <span className="text-muted-foreground">{Math.min(status.percentage, 100)}%</span>
            </div>
            <div className="h-2.5 bg-white/60 dark:bg-black/20 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${Math.min(status.percentage, 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/70 dark:bg-black/20 rounded-xl p-2.5">
              <p className="text-muted-foreground">Acumulado</p>
              <p className="font-bold">{formatMoney(status.currentAmount)}</p>
            </div>
            <div className="bg-white/70 dark:bg-black/20 rounded-xl p-2.5">
              <p className="text-muted-foreground">Meta (6 meses)</p>
              <p className="font-bold">{formatMoney(status.targetAmount)}</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Baseado na média de {formatMoney(status.avgMonthlyExpenses)}/mês nos últimos 3 meses
          </p>
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Com base nos seus gastos médios de {formatMoney(status.avgMonthlyExpenses)}/mês, você
            precisa de <strong>{formatMoney(status.targetAmount)}</strong> para ter 6 meses de
            reserva.
          </p>
          <Button size="sm" onClick={handleSetup} disabled={isSetting} className="w-full">
            {isSetting ? "Criando..." : "🛡️ Criar Meta de Emergência"}
          </Button>
        </div>
      )}
    </div>
  );
}
