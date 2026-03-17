"use client";

import { Investment } from "@dindin/shared";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, TrendingUp, TrendingDown } from "lucide-react";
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

interface Props {
  investment: Investment;
  onAddEntry: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function InvestmentCard({ investment, onAddEntry, onEdit, onDelete }: Props) {
  const isPositive = investment.gainAmount >= 0;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{investment.emoji}</span>
          <div>
            <p className="font-semibold text-sm">{investment.name}</p>
            <p className="text-xs text-muted-foreground">
              {TYPE_LABELS[investment.type] ?? investment.type}
              {investment.institution ? ` · ${investment.institution}` : ""}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onAddEntry}>Registrar movimentação</DropdownMenuItem>
            <DropdownMenuItem onClick={onEdit}>Editar</DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-xl p-3">
          <p className="text-xs text-muted-foreground mb-1">Aportado</p>
          <p className="font-bold text-sm">{formatMoney(investment.initialAmount)}</p>
        </div>
        <div className="bg-muted/50 rounded-xl p-3">
          <p className="text-xs text-muted-foreground mb-1">Valor Atual</p>
          <p className="font-bold text-sm">{formatMoney(investment.currentValue)}</p>
        </div>
      </div>

      <div
        className={`flex items-center gap-2 rounded-xl p-3 ${
          isPositive
            ? "bg-green-50 dark:bg-green-950/30"
            : "bg-red-50 dark:bg-red-950/30"
        }`}
      >
        {isPositive ? (
          <TrendingUp className="h-4 w-4 text-green-600 shrink-0" />
        ) : (
          <TrendingDown className="h-4 w-4 text-red-500 shrink-0" />
        )}
        <p className={`text-sm font-semibold ${isPositive ? "text-green-600" : "text-red-500"}`}>
          {isPositive ? "+" : ""}
          {formatMoney(investment.gainAmount)} ({isPositive ? "+" : ""}
          {investment.gainPercentage.toFixed(2)}%)
        </p>
      </div>
    </div>
  );
}
