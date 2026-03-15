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
import { createInvestment, updateInvestment } from "@/app/actions/investments";
import type { Investment, InvestmentType } from "@dindin/shared";

const INVESTMENT_TYPES: { value: InvestmentType; label: string; emoji: string }[] = [
  { value: "poupanca", label: "Poupança", emoji: "🏦" },
  { value: "cdb", label: "CDB", emoji: "📄" },
  { value: "lci_lca", label: "LCI/LCA", emoji: "🏠" },
  { value: "tesouro_direto", label: "Tesouro Direto", emoji: "🟢" },
  { value: "acoes", label: "Ações", emoji: "📈" },
  { value: "fii", label: "FIIs", emoji: "🏢" },
  { value: "crypto", label: "Cripto", emoji: "₿" },
  { value: "previdencia", label: "Previdência", emoji: "🔐" },
  { value: "outro", label: "Outro", emoji: "💼" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investment?: Investment;
  onSuccess: () => void;
}

export function InvestmentForm({ open, onOpenChange, investment, onSuccess }: Props) {
  const [name, setName] = useState(investment?.name ?? "");
  const [type, setType] = useState<InvestmentType>(investment?.type ?? "cdb");
  const [institution, setInstitution] = useState(investment?.institution ?? "");
  const [initialAmount, setInitialAmount] = useState(
    investment ? (investment.initialAmount / 100).toFixed(2) : ""
  );
  const [currentValue, setCurrentValue] = useState(
    investment ? (investment.currentValue / 100).toFixed(2) : ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedType = INVESTMENT_TYPES.find((t) => t.value === type);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const initialCents = Math.round(parseFloat(initialAmount.replace(",", ".")) * 100);
    const currentCents = Math.round(parseFloat(currentValue.replace(",", ".")) * 100);
    if (!name.trim() || isNaN(initialCents) || isNaN(currentCents)) {
      setError("Preencha todos os campos corretamente");
      return;
    }
    setIsSaving(true);
    try {
      if (investment) {
        await updateInvestment(investment.id, {
          name,
          institution: institution || undefined,
          currentValue: currentCents,
        });
      } else {
        await createInvestment({
          name,
          emoji: selectedType?.emoji,
          type,
          institution: institution || undefined,
          initialAmount: initialCents,
          currentValue: currentCents,
        });
      }
      onOpenChange(false);
      onSuccess();
    } catch {
      setError("Erro ao salvar investimento");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{investment ? "Editar Investimento" : "Novo Investimento"}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {!investment && (
            <div className="space-y-2">
              <Label>Tipo de ativo</Label>
              <div className="grid grid-cols-3 gap-2">
                {INVESTMENT_TYPES.map((t) => (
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
              placeholder="Ex: CDB Nubank 100% CDI"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="institution">Instituição (opcional)</Label>
            <Input
              id="institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Ex: Nubank, XP, Rico..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="initialAmount">
              {investment ? "Total Aportado (R$)" : "Valor Inicial (R$)"}
            </Label>
            <Input
              id="initialAmount"
              value={initialAmount}
              onChange={(e) => setInitialAmount(e.target.value)}
              placeholder="0,00"
              disabled={!!investment}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentValue">Valor Atual (R$)</Label>
            <Input
              id="currentValue"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              placeholder="0,00"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? "Salvando..." : investment ? "Salvar" : "Criar Investimento"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
