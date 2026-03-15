"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { InvestmentCard } from "@/components/features/investments/InvestmentCard";
import { InvestmentForm } from "@/components/features/investments/InvestmentForm";
import { InvestmentEntryDialog } from "@/components/features/investments/InvestmentEntryDialog";
import { InvestmentSummaryCard } from "@/components/features/investments/InvestmentSummaryCard";
import { getInvestments, getInvestmentSummary, deleteInvestment } from "@/app/actions/investments";
import type { Investment, InvestmentSummary } from "@dindin/shared";

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [summary, setSummary] = useState<InvestmentSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState<Investment | undefined>();
  const [entryDialogId, setEntryDialogId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    const [inv, sum] = await Promise.all([getInvestments(), getInvestmentSummary()]);
    if (inv.success && inv.data) setInvestments(inv.data);
    if (sum.success && sum.data) setSummary(sum.data);
    setIsLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este investimento?")) return;
    await deleteInvestment(id);
    load();
  }

  const entryInvestment = investments.find((i) => i.id === entryDialogId);

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Investimentos 📈</h1>
          <p className="text-sm text-muted-foreground">Sua carteira de ativos</p>
        </div>
        <Button size="sm" onClick={() => { setEditingInvestment(undefined); setShowForm(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Novo
        </Button>
      </div>

      {summary && summary.totalInvested > 0 && (
        <InvestmentSummaryCard summary={summary} />
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : investments.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <p className="text-5xl">📈</p>
          <p className="font-semibold text-lg">Nenhum investimento cadastrado</p>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Registre seus ativos para acompanhar a performance da sua carteira.
          </p>
          <Button onClick={() => setShowForm(true)}>Adicionar Investimento</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {investments.map((inv) => (
            <InvestmentCard
              key={inv.id}
              investment={inv}
              onAddEntry={() => setEntryDialogId(inv.id)}
              onEdit={() => { setEditingInvestment(inv); setShowForm(true); }}
              onDelete={() => handleDelete(inv.id)}
            />
          ))}
        </div>
      )}

      <InvestmentForm
        open={showForm}
        onOpenChange={setShowForm}
        investment={editingInvestment}
        onSuccess={load}
      />

      {entryInvestment && (
        <InvestmentEntryDialog
          open={!!entryDialogId}
          onOpenChange={(open) => !open && setEntryDialogId(null)}
          investmentId={entryInvestment.id}
          investmentName={entryInvestment.name}
          onSuccess={load}
        />
      )}
    </div>
  );
}
