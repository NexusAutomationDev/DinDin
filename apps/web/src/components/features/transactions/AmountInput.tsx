"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { TransactionType } from "@dindin/shared";

interface AmountInputProps {
  type: TransactionType;
  value: number;
  onChange: (value: number) => void;
}

const formatCurrency = (cents: number) => {
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export function AmountInput({ type, value, onChange }: AmountInputProps) {
  const [displayValue, setDisplayValue] = useState(() =>
    value === 0 ? "" : formatCurrency(value)
  );

  // Formata o valor para exibicao quando value muda externamente
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync display with controlled value
    setDisplayValue(value === 0 ? "" : formatCurrency(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    const cents = parseInt(raw, 10) || 0;
    onChange(cents);
  };

  return (
    <div className="relative">
      <span
        className={cn(
          "absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold",
          type === "expense" ? "text-red-500" : "text-green-500"
        )}
      >
        R$
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder="0,00"
        className={cn(
          "w-full rounded-xl border-2 bg-background py-4 pl-16 pr-4 text-right text-3xl font-bold outline-none transition-colors",
          type === "expense"
            ? "border-red-200 focus:border-red-500 dark:border-red-900"
            : "border-green-200 focus:border-green-500 dark:border-green-900"
        )}
      />
    </div>
  );
}
