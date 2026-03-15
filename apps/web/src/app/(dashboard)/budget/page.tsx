"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BudgetSummaryCard, BudgetForm } from "@/components/features/budget";
import { getBudgetSummary, getBudgets } from "@/app/actions/budgets";
import { getCategories } from "@/app/actions/categories";
import { BudgetSummaryItem, Category } from "@dindin/shared";

const currentMonth = new Date().toISOString().slice(0, 7);

export default function BudgetPage() {
  const [summary, setSummary] = useState<BudgetSummaryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    const [summaryResult, categoriesResult] = await Promise.all([
      getBudgetSummary(currentMonth),
      getCategories("expense"),
    ]);
    if (summaryResult.success && summaryResult.data) setSummary(summaryResult.data);
    if (categoriesResult.success && categoriesResult.data) setCategories(categoriesResult.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const exceeded = summary.filter((s) => s.isExceeded);
  const ok = summary.filter((s) => !s.isExceeded);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orçamento</h1>
          <p className="text-sm text-muted-foreground">
            {currentMonth.split("-").reverse().join("/")} · {summary.length} categoria{summary.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} size="sm" className="gap-1">
          <Plus className="h-4 w-4" />
          Novo limite
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : summary.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">💰</p>
          <p className="font-semibold">Nenhum limite definido</p>
          <p className="text-sm mt-1">Defina limites de gasto por categoria para acompanhar seu orçamento.</p>
          <Button onClick={() => setFormOpen(true)} className="mt-4" variant="outline">
            Definir primeiro limite
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {exceeded.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium text-destructive">⚠️ Limites excedidos</h2>
              <div className="grid gap-3">
                {exceeded.map((item) => (
                  <BudgetSummaryCard key={item.categoryId} item={item} />
                ))}
              </div>
            </div>
          )}

          {ok.length > 0 && (
            <div className="space-y-2">
              {exceeded.length > 0 && (
                <h2 className="text-sm font-medium text-muted-foreground">✅ Dentro do limite</h2>
              )}
              <div className="grid gap-3">
                {ok.map((item) => (
                  <BudgetSummaryCard key={item.categoryId} item={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <BudgetForm
        open={formOpen}
        onOpenChange={setFormOpen}
        categories={categories}
        onSuccess={load}
        currentMonth={currentMonth}
      />
    </div>
  );
}
