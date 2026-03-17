"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { IncomeSummaryCard } from "@/components/features/income/IncomeSummaryCard";
import { IncomeSourceCard } from "@/components/features/income/IncomeSourceCard";
import { IncomeSourceForm } from "@/components/features/income/IncomeSourceForm";
import {
  getIncomeSources,
  getIncomeSummary,
  deleteIncomeSource,
} from "@/app/actions/income-sources";
import type { IncomeSource, IncomeSummary } from "@dindin/shared";

const FREQ_MULTIPLIER: Record<string, number> = {
  weekly: 4.33,
  biweekly: 2.17,
  monthly: 1,
  yearly: 1 / 12,
  variable: 1,
};

function getMonthlyAmount(source: IncomeSource): number {
  return Math.round(source.amount * (FREQ_MULTIPLIER[source.frequency] ?? 1));
}

export default function IncomePage() {
  const [sources, setSources] = useState<IncomeSource[]>([]);
  const [summary, setSummary] = useState<IncomeSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSource, setEditingSource] = useState<IncomeSource | undefined>();

  const load = useCallback(async () => {
    setIsLoading(true);
    const [src, sum] = await Promise.all([getIncomeSources(), getIncomeSummary()]);
    if (src.success && src.data) setSources(src.data);
    if (sum.success && sum.data) setSummary(sum.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta fonte de renda?")) return;
    try {
      await deleteIncomeSource(id);
      load();
    } catch {
      alert("Erro ao excluir fonte de renda");
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Fontes de Renda 💰</h1>
          <p className="text-sm text-muted-foreground">Todas as suas fontes de receita</p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditingSource(undefined);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Nova
        </Button>
      </div>

      {summary && <IncomeSummaryCard summary={summary} />}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : sources.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <p className="text-5xl">💰</p>
          <p className="font-semibold text-lg">Nenhuma fonte de renda cadastrada</p>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Registre suas fontes de receita para acompanhar sua taxa de poupança.
          </p>
          <Button onClick={() => setShowForm(true)}>Adicionar Fonte</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {sources.map((src) => (
            <IncomeSourceCard
              key={src.id}
              source={src}
              monthlyAmount={getMonthlyAmount(src)}
              onEdit={() => {
                setEditingSource(src);
                setShowForm(true);
              }}
              onDelete={() => handleDelete(src.id)}
            />
          ))}
        </div>
      )}

      <IncomeSourceForm
        open={showForm}
        onOpenChange={setShowForm}
        source={editingSource}
        onSuccess={load}
      />
    </div>
  );
}
