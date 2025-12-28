"use client";

import { formatMoney, formatDateFriendly } from "@/lib/format";
import type { Transaction } from "@dindin/shared";

interface TransactionCardProps {
  transaction: Transaction;
  onClick?: () => void;
}

export function TransactionCard({ transaction, onClick }: TransactionCardProps) {
  const isExpense = transaction.type === "expense";

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-xl bg-card p-4 text-left transition-colors hover:bg-muted/50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-2xl">
          {transaction.category?.emoji || "💸"}
        </div>
        <div>
          <p className="font-medium">{transaction.description || transaction.category?.name}</p>
          <p className="text-sm text-muted-foreground">
            {transaction.category?.name} • {formatDateFriendly(transaction.date)}
          </p>
        </div>
      </div>
      <span
        className={`text-lg font-semibold ${
          isExpense
            ? "text-red-600 dark:text-red-400"
            : "text-green-600 dark:text-green-400"
        }`}
      >
        {isExpense ? "-" : "+"}
        {formatMoney(transaction.amount)}
      </span>
    </button>
  );
}
