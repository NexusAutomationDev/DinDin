"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionList, QuickAddSheet } from "@/components/features/transactions";
import { transactions } from "@/lib/mock";
import type { TransactionType, Transaction } from "@dindin/shared";

export default function TransactionsPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>("expense");
  const [filter, setFilter] = useState<"all" | "expense" | "income">("all");

  const filteredTransactions = transactions.filter((t) => {
    if (filter === "all") return true;
    return t.type === filter;
  });

  const handleAddClick = (type: TransactionType) => {
    setTransactionType(type);
    setSheetOpen(true);
  };

  const handleSave = (data: { amount: number; categoryId: string; description: string }) => {
    setSheetOpen(false);
    toast.success(
      transactionType === "expense"
        ? `Gasto de R$ ${(data.amount / 100).toFixed(2)} registrado! 📝`
        : `Entrada de R$ ${(data.amount / 100).toFixed(2)} registrada! 💰`
    );
  };

  const handleTransactionClick = (transaction: Transaction) => {
    toast.info(`${transaction.category?.emoji} ${transaction.description || transaction.category?.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Movimentacoes</h1>
          <p className="text-muted-foreground">
            {filteredTransactions.length} registros
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1 border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
            onClick={() => handleAddClick("expense")}
          >
            <Plus className="h-4 w-4" />
            Gasto
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1 border-green-200 text-green-600 hover:bg-green-50 dark:border-green-900 dark:text-green-400"
            onClick={() => handleAddClick("income")}
          >
            <Plus className="h-4 w-4" />
            Entrada
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="expense">Gastos</TabsTrigger>
          <TabsTrigger value="income">Entradas</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-4">
          <TransactionList
            transactions={filteredTransactions}
            onTransactionClick={handleTransactionClick}
          />
        </TabsContent>
      </Tabs>

      {/* Sheet */}
      <QuickAddSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        type={transactionType}
        onSave={handleSave}
      />
    </div>
  );
}
