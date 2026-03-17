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
import { addInvestmentEntry } from "@/app/actions/investments";
import type { InvestmentEntryType } from "@dindin/shared";

const ENTRY_TYPES: { value: InvestmentEntryType; label: string; emoji: string; color: string }[] =
  [
    { value: "deposit", label: "Aporte", emoji: "💰", color: "border-green-500 bg-green-50 text-green-700 dark:bg-green-950/30" },
    { value: "withdrawal", label: "Resgate", emoji: "💸", color: "border-red-500 bg-red-50 text-red-700 dark:bg-red-950/30" },
    { value: "yield", label: "Rendimento", emoji: "📈", color: "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/30" },
  ];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investmentId: string;
  investmentName: string;
  onSuccess: () => void;
}

export function InvestmentEntryDialog({
  open,
  onOpenChange,
  investmentId,
  investmentName,
  onSuccess,
}: Props) {
  const [type, setType] = useState<InvestmentEntryType>("deposit");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cents = Math.round(parseFloat(amount.replace(",", ".")) * 100);
    if (isNaN(cents) || cents <= 0) {
      setError("Informe um valor válido");
      return;
    }
    setIsSaving(true);
    try {
      await addInvestmentEntry(investmentId, { type, amount: cents, note: note || undefined, date });
      onOpenChange(false);
      setAmount("");
      setNote("");
      onSuccess();
    } catch {
      setError("Erro ao registrar movimentação");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Movimentação — {investmentName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-3 gap-2">
            {ENTRY_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-xs font-medium transition-colors ${
                  type === t.value ? t.color : "border-border hover:bg-muted"
                }`}
              >
                <span className="text-lg">{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label>Valor (R$)</Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
            />
          </div>

          <div className="space-y-2">
            <Label>Data</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Nota (opcional)</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex: Vencimento CDB..."
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? "Salvando..." : "Registrar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
