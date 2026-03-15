"use client";

import type { IncomeSource } from "@dindin/shared";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

const FREQ_LABELS: Record<string, string> = {
  weekly: "semanal",
  biweekly: "quinzenal",
  monthly: "mensal",
  yearly: "anual",
  variable: "variável",
};

interface Props {
  source: IncomeSource;
  monthlyAmount: number;
  onEdit: () => void;
  onDelete: () => void;
}

export function IncomeSourceCard({ source, monthlyAmount, onEdit, onDelete }: Props) {
  const hasGoal = source.goalAmount && source.goalAmount > 0;
  const pct = hasGoal
    ? Math.min(100, Math.round((monthlyAmount / source.goalAmount!) * 100))
    : null;

  return (
    <div className="rounded-2xl border bg-card p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{source.emoji}</span>
          <div>
            <p className="font-semibold text-sm">{source.name}</p>
            <p className="text-xs text-muted-foreground">
              {TYPE_LABELS[source.type] ?? source.type} · {FREQ_LABELS[source.frequency]}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {!source.isActive && (
            <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
              inativo
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>Editar</DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Valor mensal estimado</p>
          <p className="font-bold text-base">{formatMoney(monthlyAmount)}</p>
        </div>
        {hasGoal && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Meta</p>
            <p className="text-sm font-medium">{formatMoney(source.goalAmount!)}</p>
          </div>
        )}
      </div>

      {pct !== null && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{pct}% da meta</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${pct >= 100 ? "bg-green-500" : "bg-primary"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
