"use client";

import { useState } from "react";
import { useQueryState, parseAsStringLiteral } from "nuqs";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionList, QuickAddSheet, TransactionEditDialog, RecurringTransactionList } from "@/components/features/transactions";
import { useTransactions, useCreateTransaction } from "@/hooks";
import type { TransactionType, Transaction, CreateTransactionDTO } from "@dindin/shared";

const filterOptions = ["all", "expense", "income", "recurring"] as const;

export function TransactionsContent() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>("expense");
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [filter, setFilter] = useQueryState(
    "type",
    parseAsStringLiteral(filterOptions).withDefault("all")
  );

  const { data, isLoading } = useTransactions(
    filter === "all" || filter === "recurring" ? {} : { type: filter },
    { enabled: filter !== "recurring" }
  );
  const createTransaction = useCreateTransaction();

  const transactions = data?.data ?? [];

  const handleAddClick = (type: TransactionType) => {
    setTransactionType(type);
    setSheetOpen(true);
  };

  const handleSave = async (data: { amount: number; categoryId: string; description: string }) => {
    try {
      const input: CreateTransactionDTO = {
        type: transactionType,
        amount: data.amount,
        categoryId: data.categoryId,
        description: data.description,
      };

      await createTransaction.mutateAsync(input);
      setSheetOpen(false);

      toast.success(
        transactionType === "expense"
          ? `Gasto de R$ ${(data.amount / 100).toFixed(2)} registrado!`
          : `Entrada de R$ ${(data.amount / 100).toFixed(2)} registrada!`
      );
    } catch {
      toast.error("Erro ao salvar transacao");
    }
  };

  const handleTransactionClick = (transaction: Transaction) => {
    setEditTransaction(transaction);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Movimentacoes</h1>
          <p className="text-muted-foreground">
            {isLoading ? "..." : `${transactions.length} registros`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1 border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
            onClick={() => handleAddClick("expense")}
            disabled={createTransaction.isPending}
          >
            {createTransaction.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Gasto
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1 border-green-200 text-green-600 hover:bg-green-50 dark:border-green-900 dark:text-green-400"
            onClick={() => handleAddClick("income")}
            disabled={createTransaction.isPending}
          >
            {createTransaction.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Entrada
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="expense">Gastos</TabsTrigger>
          <TabsTrigger value="income">Entradas</TabsTrigger>
          <TabsTrigger value="recurring" className="gap-1">
            Fixos
          </TabsTrigger>
        </TabsList>

        {filter === "recurring" ? (
          <TabsContent value="recurring" className="mt-4">
            <RecurringTransactionList />
          </TabsContent>
        ) : (
          <TabsContent value={filter} className="mt-4">
            <TransactionList
              transactions={transactions}
              onTransactionClick={handleTransactionClick}
              isLoading={isLoading}
            />
          </TabsContent>
        )}
      </Tabs>

      {/* Add Dialog */}
      <QuickAddSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        type={transactionType}
        onSave={handleSave}
      />

      {/* Edit Dialog */}
      <TransactionEditDialog
        transaction={editTransaction}
        open={!!editTransaction}
        onOpenChange={(open) => !open && setEditTransaction(null)}
      />
    </div>
  );
}
