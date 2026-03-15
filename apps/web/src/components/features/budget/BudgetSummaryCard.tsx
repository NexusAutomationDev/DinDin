"use client";

import { BudgetSummaryItem } from "@dindin/shared";
import { cn } from "@/lib/utils";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

interface BudgetSummaryCardProps {
  item: BudgetSummaryItem;
  onEdit?: () => void;
}

export function BudgetSummaryCard({ item, onEdit }: BudgetSummaryCardProps) {
  const pct = Math.min(item.percentageUsed, 100);
  const barColor = item.isExceeded
    ? "bg-red-500"
    : item.percentageUsed >= 80
    ? "bg-yellow-500"
    : "bg-green-500";

  return (
    <div
      className="rounded-2xl border bg-card p-4 space-y-3 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={onEdit}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{item.category.emoji}</span>
          <span className="font-medium text-sm">{item.category.name}</span>
        </div>
        {item.isExceeded && (
          <span className="text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
            Excedido
          </span>
        )}
      </div>

      {/* Barra de progresso */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          {formatMoney(item.spentAmount)} gastos
        </span>
        <span>
          Limite: {formatMoney(item.limitAmount)}
        </span>
      </div>

      {item.isExceeded ? (
        <p className="text-xs text-red-500 font-medium">
          +{formatMoney(Math.abs(item.remainingAmount))} acima do limite
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {formatMoney(item.remainingAmount)} restando
        </p>
      )}
    </div>
  );
}
