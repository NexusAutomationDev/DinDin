"use client";

import { Button } from "@/components/ui/button";
import { Plus, Minus } from "lucide-react";

interface QuickActionsProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
}

export function QuickActions({ onAddExpense, onAddIncome }: QuickActionsProps) {
  return (
    <div id="tour-quick-actions" className="flex gap-2 md:gap-3">
      <Button
        onClick={onAddExpense}
        variant="outline"
        className="flex-1 gap-1.5 border-red-200 py-5 text-sm text-red-600 active:scale-95 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950 md:gap-2 md:py-2 md:text-base"
      >
        <Minus className="h-4 w-4 md:h-4 md:w-4" />
        Gastei
      </Button>
      <Button
        onClick={onAddIncome}
        variant="outline"
        className="flex-1 gap-1.5 border-green-200 py-5 text-sm text-green-600 active:scale-95 hover:bg-green-50 hover:text-green-700 dark:border-green-900 dark:text-green-400 dark:hover:bg-green-950 md:gap-2 md:py-2 md:text-base"
      >
        <Plus className="h-4 w-4 md:h-4 md:w-4" />
        Entrou
      </Button>
    </div>
  );
}
