"use client";

import { TransactionCard } from "./TransactionCard";
import type { Transaction } from "@dindin/shared";

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionClick?: (transaction: Transaction) => void;
}

export function TransactionList({ transactions, onTransactionClick }: TransactionListProps) {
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

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => {
        const dateTransactions = groupedByDate[date];
        const formattedDate = formatDateHeader(date);

        return (
          <div key={date}>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">
              {formattedDate}
            </h3>
            <div className="space-y-2">
              {dateTransactions.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  transaction={transaction}
                  onClick={() => onTransactionClick?.(transaction)}
                />
              ))}
            </div>
          </div>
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
