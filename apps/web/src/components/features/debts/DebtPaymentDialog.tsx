"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Debt } from "@dindin/shared";
import { payDebt } from "@/app/actions/debts";
import { toast } from "sonner";

interface DebtPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  debt: Debt | null;
  onSuccess: () => void;
}

export function DebtPaymentDialog({
  open,
  onOpenChange,
  debt,
  onSuccess,
}: DebtPaymentDialogProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isPending, setIsPending] = useState(false);

  if (!debt) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || !debt) return;

    setIsPending(true);
    const result = await payDebt(debt.id, {
      amount: Math.round(parseFloat(amount.replace(",", ".")) * 100),
      note: note || undefined,
    });
    setIsPending(false);

    if (result.success) {
      toast.success("Pagamento registrado!");
      setAmount("");
      setNote("");
      onOpenChange(false);
      onSuccess();
    } else {
      toast.error(result.error ?? "Erro ao registrar pagamento");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {debt.emoji} Pagar {debt.name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Valor pago (R$)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-lg h-12"
            />
            <p className="text-xs text-muted-foreground">
              Saldo devedor: {(debt.currentBalance / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Observação (opcional)</Label>
            <Input
              id="note"
              type="text"
              placeholder="Ex: fatura março"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full h-12" disabled={isPending || !amount}>
            {isPending ? "Registrando..." : "Confirmar pagamento"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
