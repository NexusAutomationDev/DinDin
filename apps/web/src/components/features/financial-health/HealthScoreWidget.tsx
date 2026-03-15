"use client";

import { FinancialHealthScore } from "@dindin/shared";

const LEVEL_CONFIG = {
  crítico: { color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30", bar: "bg-red-500", emoji: "🚨" },
  atenção: { color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30", bar: "bg-orange-500", emoji: "⚠️" },
  regular: { color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-950/30", bar: "bg-yellow-500", emoji: "😐" },
  bom: { color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30", bar: "bg-blue-500", emoji: "👍" },
  excelente: { color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30", bar: "bg-green-500", emoji: "🌟" },
};

const BREAKDOWN_LABELS = {
  budget: { label: "Orçamento", emoji: "💰" },
  savings: { label: "Poupança", emoji: "🏦" },
  debt: { label: "Dívidas", emoji: "💳" },
  emergency: { label: "Emergência", emoji: "🛡️" },
  streak: { label: "Consistência", emoji: "🔥" },
};

interface Props {
  score: FinancialHealthScore;
}

export function HealthScoreWidget({ score }: Props) {
  const config = LEVEL_CONFIG[score.level];

  return (
    <div className={`rounded-2xl border p-5 space-y-4 ${config.bg}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">Saúde Financeira</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-bold ${config.color}`}>{score.total}</span>
            <span className="text-sm text-muted-foreground">/100</span>
          </div>
        </div>
        <div className="text-center">
          <span className="text-3xl">{config.emoji}</span>
          <p className={`text-xs font-semibold capitalize ${config.color}`}>{score.level}</p>
        </div>
      </div>

      <div className="h-2 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${config.bar}`}
          style={{ width: `${score.total}%` }}
        />
      </div>

      <div className="grid grid-cols-5 gap-2">
        {(Object.entries(score.breakdown) as [keyof typeof BREAKDOWN_LABELS, number][]).map(
          ([key, value]) => {
            const meta = BREAKDOWN_LABELS[key];
            const pct = (value / 20) * 100;
            return (
              <div key={key} className="text-center space-y-1">
                <span className="text-base">{meta.emoji}</span>
                <div className="h-1 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${config.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{value}/20</p>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}
