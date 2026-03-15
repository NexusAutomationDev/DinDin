"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CreateDebtDTO, DebtType } from "@dindin/shared";
import { createDebt } from "@/app/actions/debts";
import { toast } from "sonner";

const DEBT_EMOJIS = ["💳", "🏦", "📉", "🏠", "🚗", "💸", "📋", "⚠️"];

const DEBT_TYPES: { value: DebtType; label: string }[] = [
  { value: "cartao_credito", label: "Cartão de Crédito" },
  { value: "emprestimo", label: "Empréstimo" },
  { value: "cheque_especial", label: "Cheque Especial" },
  { value: "financiamento", label: "Financiamento" },
  { value: "outro", label: "Outro" },
];

interface DebtFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DebtForm({ open, onOpenChange, onSuccess }: DebtFormProps) {
  const [emoji, setEmoji] = useState("💳");
  const [name, setName] = useState("");
  const [type, setType] = useState<DebtType>("cartao_credito");
  const [totalAmount, setTotalAmount] = useState("");
  const [currentBalance, setCurrentBalance] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [minimumPayment, setMinimumPayment] = useState("");
  const [creditor, setCreditor] = useState("");
  const [dueDay, setDueDay] = useState("10");
  const [isPending, setIsPending] = useState(false);

  function parseCents(value: string) {
    return Math.round(parseFloat(value.replace(",", ".")) * 100);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);

    const dto: CreateDebtDTO = {
      emoji,
      name,
      type,
      totalAmount: parseCents(totalAmount),
      currentBalance: parseCents(currentBalance || totalAmount),
      interestRate: parseFloat(interestRate.replace(",", ".")),
      minimumPayment: parseCents(minimumPayment),
      creditor: creditor || undefined,
      dueDay: parseInt(dueDay),
    };

    const result = await createDebt(dto);
    setIsPending(false);

    if (result.success) {
      toast.success("Dívida cadastrada!");
      onOpenChange(false);
      onSuccess();
    } else {
      toast.error(result.error ?? "Erro ao cadastrar dívida");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl pb-8 max-h-[90vh] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Cadastrar dívida</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Emoji */}
          <div className="space-y-2">
            <Label>Ícone</Label>
            <div className="flex gap-2 flex-wrap">
              {DEBT_EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`text-2xl p-2 rounded-xl border transition-colors ${
                    emoji === e ? "border-primary bg-primary/10" : "border-border"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="name">Nome da dívida</Label>
            <Input id="name" placeholder="Ex: Nubank, Caixa..." value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          {/* Tipo */}
          <div className="space-y-2">
            <Label>Tipo</Label>
            <div className="grid grid-cols-2 gap-2">
              {DEBT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`p-2 rounded-xl border text-sm transition-colors ${
                    type === t.value ? "border-primary bg-primary/10" : "border-border hover:bg-accent"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Valores */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="totalAmount">Valor original (R$)</Label>
              <Input id="totalAmount" inputMode="decimal" placeholder="0,00" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentBalance">Saldo devedor (R$)</Label>
              <Input id="currentBalance" inputMode="decimal" placeholder="= valor original" value={currentBalance} onChange={(e) => setCurrentBalance(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="interestRate">Juros ao mês (%)</Label>
              <Input id="interestRate" inputMode="decimal" placeholder="Ex: 2,5" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minimumPayment">Pagamento mínimo (R$)</Label>
              <Input id="minimumPayment" inputMode="decimal" placeholder="0,00" value={minimumPayment} onChange={(e) => setMinimumPayment(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="creditor">Credor (opcional)</Label>
              <Input id="creditor" placeholder="Ex: Nubank" value={creditor} onChange={(e) => setCreditor(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDay">Dia de vencimento</Label>
              <Input id="dueDay" type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(e.target.value)} required />
            </div>
          </div>

          <Button type="submit" className="w-full h-12" disabled={isPending}>
            {isPending ? "Cadastrando..." : "Cadastrar dívida"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
