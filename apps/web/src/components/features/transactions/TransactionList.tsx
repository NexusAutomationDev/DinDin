"use client";

import { motion } from "framer-motion";
import { TransactionCard } from "./TransactionCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Transaction } from "@dindin/shared";

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionClick?: (transaction: Transaction) => void;
  isLoading?: boolean;
}

export function TransactionList({ transactions, onTransactionClick, isLoading }: TransactionListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div>
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <span className="text-5xl">📭</span>
        <p className="mt-4 text-lg font-medium">Nenhum movimento</p>
        <p className="text-muted-foreground">Comece registrando seus gastos!</p>
      </div>
    );
  }

  // Agrupa por data
  const groupedByDate = transactions.reduce((acc, transaction) => {
    const date = transaction.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(transaction);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const sortedDates = Object.keys(groupedByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  let globalIndex = 0;

  return (
    <div className="space-y-6">
      {sortedDates.map((date, dateIndex) => {
        // Ordena por createdAt desc (mais recente primeiro)
        const dateTransactions = groupedByDate[date].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const formattedDate = formatDateHeader(date);

        return (
          <motion.div
            key={date}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: dateIndex * 0.05 }}
          >
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">
              {formattedDate}
            </h3>
            <div className="space-y-2">
              {dateTransactions.map((transaction) => {
                const index = globalIndex++;
                return (
                  <TransactionCard
                    key={transaction.id}
                    transaction={transaction}
                    onClick={() => onTransactionClick?.(transaction)}
                    index={index}
                  />
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function formatDateHeader(dateString: string): string {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (dateString === today) return "Hoje";
  if (dateString === yesterday) return "Ontem";

  return new Date(dateString + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
