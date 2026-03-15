"use client";

import { Debt } from "@dindin/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

const DEBT_LABELS: Record<string, string> = {
  cartao_credito: "Cartão de Crédito",
  emprestimo: "Empréstimo",
  cheque_especial: "Cheque Especial",
  financiamento: "Financiamento",
  outro: "Outro",
};

interface DebtCardProps {
  debt: Debt;
  onPay: () => void;
  onEdit: () => void;
}

export function DebtCard({ debt, onPay, onEdit }: DebtCardProps) {
  const paidPercent = debt.totalAmount > 0
    ? Math.round(((debt.totalAmount - debt.currentBalance) / debt.totalAmount) * 100)
    : 100;

  return (
    <div className="rounded-2xl border bg-card p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{debt.emoji}</span>
          <div>
            <p className="font-semibold">{debt.name}</p>
            <p className="text-xs text-muted-foreground">
              {DEBT_LABELS[debt.type]} {debt.creditor ? `· ${debt.creditor}` : ""}
            </p>
          </div>
        </div>
        <Badge variant={debt.isActive ? "destructive" : "secondary"}>
          {debt.isActive ? "Ativa" : "Quitada"}
        </Badge>
      </div>

      {/* Saldo devedor */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Saldo devedor</p>
          <p className="text-2xl font-bold text-destructive">
            {formatMoney(debt.currentBalance)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Juros ao mês</p>
          <p className="text-sm font-medium">{debt.interestRate.toFixed(1)}%</p>
        </div>
      </div>

      {/* Barra de progresso de quitação */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progresso de quitação</span>
          <span>{paidPercent}%</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{ width: `${paidPercent}%` }}
          />
        </div>
      </div>

      {/* Parcela mínima e vencimento */}
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Mínimo: {formatMoney(debt.minimumPayment)}/mês</span>
        <span>Vence dia {debt.dueDay}</span>
      </div>

      {/* Ações */}
      {debt.isActive && (
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={onPay} className="flex-1">
            Registrar pagamento
          </Button>
          <Button size="sm" variant="outline" onClick={onEdit}>
            Editar
          </Button>
        </div>
      )}
    </div>
  );
}
