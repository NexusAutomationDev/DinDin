"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  BalanceCard,
  DailySummary,
  RecentTransactions,
  QuickActions,
  StreakBadge,
} from "@/components/features/dashboard";
import { QuickAddSheet } from "@/components/features/transactions";
import { createTransaction } from "@/app/actions/transactions";
import type { TransactionType } from "@dindin/shared";

export default function DashboardPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>("expense");
  const [refreshKey, setRefreshKey] = useState(0);
  const [, startTransition] = useTransition();

  const handleAddExpense = () => {
    setTransactionType("expense");
    setSheetOpen(true);
  };

  const handleAddIncome = () => {
    setTransactionType("income");
    setSheetOpen(true);
  };

  const handleSave = (data: { amount: number; categoryId: string; description: string }) => {
    startTransition(async () => {
      const result = await createTransaction({
        type: transactionType,
        amount: data.amount,
        categoryId: data.categoryId,
        description: data.description || (transactionType === "expense" ? "Gasto" : "Entrada"),
      });

      if (result.success) {
        setSheetOpen(false);
        setRefreshKey((k) => k + 1);
        toast.success(
          transactionType === "expense"
            ? `Gasto de R$ ${(data.amount / 100).toFixed(2)} registrado!`
            : `Entrada de R$ ${(data.amount / 100).toFixed(2)} registrada!`
        );
      } else {
        toast.error(result.error || "Erro ao salvar transação");
      }
    });
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Saudação */}
      <div>
        <h1 className="text-xl font-bold md:text-2xl">E aí! 👋</h1>
        <p className="text-sm text-muted-foreground md:text-base">Como tá a grana hoje?</p>
      </div>

      {/* Streak */}
      <StreakBadge />

      {/* Saldo */}
      <BalanceCard refreshKey={refreshKey} />

      {/* Botoes rapidos */}
      <QuickActions onAddExpense={handleAddExpense} onAddIncome={handleAddIncome} />

      {/* Resumo do dia */}
      <DailySummary refreshKey={refreshKey} />

      {/* Últimas transações */}
      <RecentTransactions refreshKey={refreshKey} />

      {/* Sheet para adicionar */}
      <QuickAddSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        type={transactionType}
        onSave={handleSave}
      />
    </div>
  );
}
