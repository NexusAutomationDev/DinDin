"use client";

import { Button } from "@/components/ui/button";
import { Plus, Minus } from "lucide-react";

interface QuickActionsProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
}

export function QuickActions({ onAddExpense, onAddIncome }: QuickActionsProps) {
  return (
    <div className="flex gap-3">
      <Button
        onClick={onAddExpense}
        variant="outline"
        className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
      >
        <Minus className="h-4 w-4" />
        Gastei
      </Button>
      <Button
        onClick={onAddIncome}
        variant="outline"
        className="flex-1 gap-2 border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 dark:border-green-900 dark:text-green-400 dark:hover:bg-green-950"
      >
        <Plus className="h-4 w-4" />
        Entrou
      </Button>
    </div>
  );
}
