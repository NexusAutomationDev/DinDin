"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  BalanceCard,
  DailySummary,
  RecentTransactions,
  QuickActions,
  StreakBadge,
} from "@/components/features/dashboard";
import { QuickAddSheet } from "@/components/features/transactions";
import { HealthScoreWidget } from "@/components/features/financial-health/HealthScoreWidget";
import { NetWorthCard } from "@/components/features/financial-health/NetWorthCard";
import { createTransaction } from "@/app/actions/transactions";
import { getFinancialHealthScore, getNetWorth } from "@/app/actions/financial-health";
import type {
  TransactionType,
  Transaction,
  BalanceInfo,
  DailySummary as DailySummaryType,
  UserStreak,
  FinancialHealthScore,
  NetWorth,
} from "@dindin/shared";

interface DashboardContentProps {
  initialBalance: BalanceInfo | null;
  initialDailySummary: DailySummaryType | null;
  initialTransactions: Transaction[];
  initialStreak: UserStreak | null;
}

export function DashboardContent({
  initialBalance,
  initialDailySummary,
  initialTransactions,
  initialStreak,
}: DashboardContentProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>("expense");
  const [refreshKey, setRefreshKey] = useState(0);
  const [, startTransition] = useTransition();
  const [healthScore, setHealthScore] = useState<FinancialHealthScore | null>(null);
  const [netWorth, setNetWorth] = useState<NetWorth | null>(null);

  const loadWidgets = useCallback(async () => {
    const [score, nw] = await Promise.all([getFinancialHealthScore(), getNetWorth()]);
    if (score.success && score.data) setHealthScore(score.data);
    if (nw.success && nw.data) setNetWorth(nw.data);
  }, []);

  useEffect(() => { loadWidgets(); }, [loadWidgets]);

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
        <h1 className="text-xl font-bold md:text-2xl">E ai! 👋</h1>
        <p className="text-sm text-muted-foreground md:text-base">Como ta a grana hoje?</p>
      </div>

      {/* Streak */}
      <StreakBadge initialData={initialStreak} refreshKey={refreshKey} />

      {/* Saldo */}
      <BalanceCard initialData={initialBalance} refreshKey={refreshKey} />

      {/* Botões rápidos */}
      <QuickActions onAddExpense={handleAddExpense} onAddIncome={handleAddIncome} />

      {/* Resumo do dia */}
      <DailySummary initialData={initialDailySummary} refreshKey={refreshKey} />

      {/* Últimas transações */}
      <RecentTransactions initialData={initialTransactions} refreshKey={refreshKey} />

      {/* Score de Saúde + Patrimônio */}
      {healthScore && <HealthScoreWidget score={healthScore} />}
      {netWorth && netWorth.assets > 0 && <NetWorthCard netWorth={netWorth} />}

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
