"use client";

import { DebtPayoffPlan } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface PayoffPlanViewProps {
  snowball: DebtPayoffPlan;
  avalanche: DebtPayoffPlan;
  debtNames: Record<string, string>; // id -> name
}

function PlanCard({ plan, label, emoji, description, debtNames }: {
  plan: DebtPayoffPlan;
  label: string;
  emoji: string;
  description: string;
  debtNames: Record<string, string>;
}) {
  const years = Math.floor(plan.totalMonths / 12);
  const months = plan.totalMonths % 12;
  const timeLabel = years > 0
    ? `${years} ano${years > 1 ? "s" : ""} e ${months} mês${months !== 1 ? "es" : ""}`
    : `${months} mês${months !== 1 ? "es" : ""}`;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{emoji}</span>
        <div>
          <h3 className="font-bold">{label}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-3 text-center">
          <p className="text-xs text-muted-foreground">Tempo para quitar</p>
          <p className="font-bold text-sm mt-1">{timeLabel}</p>
        </div>
        <div className="rounded-xl bg-muted p-3 text-center">
          <p className="text-xs text-muted-foreground">Total de juros</p>
          <p className="font-bold text-sm mt-1 text-destructive">
            {formatMoney(plan.totalInterestPaid)}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs text-muted-foreground mb-2">Ordem de quitação</p>
        <div className="space-y-1">
          {plan.order.map((id, i) => (
            <div key={id} className="flex items-center gap-2 text-sm">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">
                {i + 1}
              </span>
              <span>{debtNames[id] ?? id}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PayoffPlanView({ snowball, avalanche, debtNames }: PayoffPlanViewProps) {
  if (snowball.totalMonths === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-4xl mb-3">🎉</p>
        <p className="font-semibold">Nenhuma dívida ativa!</p>
        <p className="text-sm">Cadastre suas dívidas para ver o plano de quitação.</p>
      </div>
    );
  }

  const avalancheSaves = snowball.totalInterestPaid - avalanche.totalInterestPaid;
  const snowballFaster = snowball.totalMonths < avalanche.totalMonths;

  return (
    <div className="space-y-4">
      {avalancheSaves > 0 && (
        <div className="rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 text-sm text-green-800 dark:text-green-300">
          💡 O método Avalanche economiza {formatMoney(avalancheSaves)} em juros comparado ao Bola de Neve.
        </div>
      )}

      <PlanCard
        plan={snowball}
        label="Bola de Neve"
        emoji="⛄"
        description="Quita a menor dívida primeiro — mais motivação"
        debtNames={debtNames}
      />

      <PlanCard
        plan={avalanche}
        label="Avalanche"
        emoji="🏔️"
        description="Quita o maior juros primeiro — economiza mais"
        debtNames={debtNames}
      />
    </div>
  );
}
