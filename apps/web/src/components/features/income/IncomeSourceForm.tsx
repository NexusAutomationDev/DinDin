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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createIncomeSource, updateIncomeSource } from "@/app/actions/income-sources";
import type { IncomeSource, IncomeSourceType, IncomeFrequency } from "@dindin/shared";

const INCOME_TYPES: { value: IncomeSourceType; label: string; emoji: string }[] = [
  { value: "salary", label: "Salário", emoji: "💼" },
  { value: "freelance", label: "Freelance", emoji: "💻" },
  { value: "dividends", label: "Dividendos", emoji: "📈" },
  { value: "rent", label: "Aluguel", emoji: "🏠" },
  { value: "pension", label: "Pensão", emoji: "👴" },
  { value: "business", label: "Negócio", emoji: "🏪" },
  { value: "other", label: "Outro", emoji: "💰" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source?: IncomeSource;
  onSuccess: () => void;
}

export function IncomeSourceForm({ open, onOpenChange, source, onSuccess }: Props) {
  const [type, setType] = useState<IncomeSourceType>(source?.type ?? "salary");
  const [name, setName] = useState(source?.name ?? "");
  const [amount, setAmount] = useState(source ? (source.amount / 100).toFixed(2) : "");
  const [frequency, setFrequency] = useState<IncomeFrequency>(source?.frequency ?? "monthly");
  const [goalAmount, setGoalAmount] = useState(
    source?.goalAmount ? (source.goalAmount / 100).toFixed(2) : ""
  );
  const [notes, setNotes] = useState(source?.notes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedType = INCOME_TYPES.find((t) => t.value === type);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amountCents = Math.round(parseFloat(amount.replace(",", ".")) * 100);
    if (!name.trim() || isNaN(amountCents) || amountCents <= 0) {
      setError("Preencha nome e valor corretamente");
      return;
    }
    const goalCents = goalAmount
      ? Math.round(parseFloat(goalAmount.replace(",", ".")) * 100)
      : undefined;

    setIsSaving(true);
    try {
      if (source) {
        await updateIncomeSource(source.id, {
          name,
          amount: amountCents,
          frequency,
          goalAmount: goalCents,
          notes: notes || undefined,
        });
      } else {
        await createIncomeSource({
          name,
          emoji: selectedType?.emoji,
          type,
          amount: amountCents,
          frequency,
          goalAmount: goalCents,
          notes: notes || undefined,
        });
      }
      onOpenChange(false);
      onSuccess();
    } catch {
      setError("Erro ao salvar fonte de renda");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{source ? "Editar Fonte de Renda" : "Nova Fonte de Renda"}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {!source && (
            <div className="space-y-2">
              <Label>Tipo</Label>
              <div className="grid grid-cols-4 gap-2">
                {INCOME_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setType(t.value)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs transition-colors ${
                      type === t.value
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <span className="text-lg">{t.emoji}</span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Salário CLT, Aluguel Apt 302..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Valor (R$)</Label>
            <Input
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
            />
          </div>

          <div className="space-y-2">
            <Label>Frequência</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as IncomeFrequency)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Semanal</SelectItem>
                <SelectItem value="biweekly">Quinzenal</SelectItem>
                <SelectItem value="monthly">Mensal</SelectItem>
                <SelectItem value="yearly">Anual</SelectItem>
                <SelectItem value="variable">Variável</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal">Meta de renda (R$, opcional)</Label>
            <Input
              id="goal"
              value={goalAmount}
              onChange={(e) => setGoalAmount(e.target.value)}
              placeholder="Ex: 5000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Renovação em março..."
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? "Salvando..." : source ? "Salvar" : "Criar Fonte"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
