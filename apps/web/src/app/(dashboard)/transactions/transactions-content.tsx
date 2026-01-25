"use client";

import { useState, useEffect, useTransition, useCallback, useRef } from "react";
import { useQueryState, parseAsStringLiteral } from "nuqs";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionList, QuickAddSheet, TransactionEditDialog, RecurringTransactionList, ScheduledTransactionList } from "@/components/features/transactions";
import { fetchTransactionsWithOffline, createTransactionWithOffline } from "@/lib/offline";
import type { TransactionType, Transaction, CreateTransactionDTO, PaginatedResponse } from "@dindin/shared";

const filterOptions = ["all", "expense", "income", "recurring", "scheduled"] as const;

interface TransactionsContentProps {
  initialData?: PaginatedResponse<Transaction> | null;
}

export function TransactionsContent({ initialData }: TransactionsContentProps) {
  const searchParams = useSearchParams();

  // Parse URL params for PWA shortcuts and share target
  const newType = searchParams.get("new");
  const urlDescription = searchParams.get("description");
  const urlAmount = searchParams.get("amount");
  const hasNewParam = newType === "expense" || newType === "income";

  const [sheetOpen, setSheetOpen] = useState(hasNewParam);
  const [transactionType, setTransactionType] = useState<TransactionType>(
    hasNewParam ? (newType as TransactionType) : "expense"
  );
  const [initialDescription, setInitialDescription] = useState<string | undefined>(
    urlDescription || undefined
  );
  const [initialAmount, setInitialAmount] = useState<number | undefined>(
    urlAmount ? Math.round(parseFloat(urlAmount) * 100) : undefined
  );
  const urlParamsCleared = useRef(false);

  // Clear URL params after initial render (one-time effect)
  useEffect(() => {
    if (hasNewParam && !urlParamsCleared.current) {
      urlParamsCleared.current = true;
      const url = new URL(window.location.href);
      url.searchParams.delete("new");
      url.searchParams.delete("description");
      url.searchParams.delete("amount");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  }, [hasNewParam]);

  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<PaginatedResponse<Transaction> | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(!initialData);
  const [filter, setFilter] = useQueryState(
    "type",
    parseAsStringLiteral(filterOptions).withDefault("all")
  );
  const isFirstRender = useRef(true);

  const loadTransactions = useCallback(async () => {
    if (filter === "recurring" || filter === "scheduled") {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const params = filter === "all" ? {} : { type: filter as TransactionType };

    const result = await fetchTransactionsWithOffline(params);
    setData({
      data: result.data,
      total: result.data.length,
      page: 1,
      limit: result.data.length,
      totalPages: 1,
    });
    setIsLoading(false);
  }, [filter]);

  useEffect(() => {
    // Pula o fetch inicial se ja tem dados do servidor e filtro e "all"
    if (isFirstRender.current && initialData && filter === "all") {
      isFirstRender.current = false;
      return;
    }
    isFirstRender.current = false;
    loadTransactions(); // eslint-disable-line react-hooks/set-state-in-effect -- intentional: fetch data on mount and filter change
  }, [loadTransactions, initialData, filter]);

  const transactions = data?.data ?? [];

  const handleAddClick = (type: TransactionType) => {
    setTransactionType(type);
    setInitialAmount(undefined);
    setInitialDescription(undefined);
    setSheetOpen(true);
  };

  const handleSave = (formData: { amount: number; categoryId: string; description: string }) => {
    const input: CreateTransactionDTO = {
      type: transactionType,
      amount: formData.amount,
      categoryId: formData.categoryId,
      description: formData.description,
    };

    startTransition(async () => {
      const result = await createTransactionWithOffline(input);

      if (result.success) {
        setSheetOpen(false);

        const amountText = `R$ ${(formData.amount / 100).toFixed(2)}`;
        const successMessage =
          transactionType === "expense"
            ? `Gasto de ${amountText} registrado!`
            : `Entrada de ${amountText} registrada!`;

        if (result.isOffline) {
          toast.success(`${successMessage} (será sincronizado quando voltar online)`);
        } else {
          toast.success(successMessage);
        }

        loadTransactions();
      } else {
        toast.error(result.error || "Erro ao salvar transação");
      }
    });
  };

  const handleTransactionClick = (transaction: Transaction) => {
    setEditTransaction(transaction);
  };

  const handleEditClose = (open: boolean) => {
    if (!open) {
      setEditTransaction(null);
      loadTransactions();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Movimentações</h1>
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
            disabled={isPending}
          >
            {isPending ? (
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
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Entrada
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Tabs id="tour-transactions-list" value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="expense">Gastos</TabsTrigger>
          <TabsTrigger value="income">Entradas</TabsTrigger>
          <TabsTrigger value="recurring">Fixos</TabsTrigger>
          <TabsTrigger value="scheduled">Agendadas</TabsTrigger>
        </TabsList>

        {filter === "recurring" ? (
          <TabsContent value="recurring" className="mt-4">
            <RecurringTransactionList />
          </TabsContent>
        ) : filter === "scheduled" ? (
          <TabsContent value="scheduled" className="mt-4">
            <ScheduledTransactionList />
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
        initialAmount={initialAmount}
        initialDescription={initialDescription}
      />

      {/* Edit Dialog */}
      <TransactionEditDialog
        transaction={editTransaction}
        open={!!editTransaction}
        onOpenChange={handleEditClose}
      />
    </div>
  );
}
