"use client";

import { motion } from "framer-motion";
import { formatMoney, formatDateFriendly } from "@/lib/format";
import { haptics } from "@/lib/haptics";
import type { Transaction } from "@dindin/shared";

interface TransactionCardProps {
  transaction: Transaction;
  onClick?: () => void;
  index?: number;
}

export function TransactionCard({ transaction, onClick, index = 0 }: TransactionCardProps) {
  const isExpense = transaction.type === "expense";

  const handleClick = () => {
    haptics.selection();
    onClick?.();
  };

  return (
    <motion.button
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      whileHover={{ x: 4, backgroundColor: "rgba(0,0,0,0.02)" }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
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
    </motion.button>
  );
}
