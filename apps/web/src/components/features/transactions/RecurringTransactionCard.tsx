"use client";

import { MoreHorizontal, Pause, Play, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { RecurringTransaction } from "@dindin/shared";

interface RecurringTransactionCardProps {
  recurring: RecurringTransaction;
  onPause: () => void;
  onResume: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecurringTransactionCard({
  recurring,
  onPause,
  onResume,
  onEdit,
  onDelete,
}: RecurringTransactionCardProps) {
  const isPaused = recurring.status === "paused";
  const isExpense = recurring.type === "expense";

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border bg-card p-4 transition-opacity",
        isPaused && "opacity-50"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-2xl">
          {recurring.category?.emoji || "💰"}
        </div>
        <div>
          <p className="font-medium">{recurring.description}</p>
          <p className="text-sm text-muted-foreground">
            {recurring.category?.name} - Todo dia {recurring.dayOfMonth}
            {isPaused && " (pausado)"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={cn(
            "text-lg font-semibold",
            isExpense ? "text-red-500" : "text-green-500"
          )}
        >
          {isExpense ? "-" : "+"}
          {formatCurrency(recurring.amount)}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            {isPaused ? (
              <DropdownMenuItem onClick={onResume}>
                <Play className="mr-2 h-4 w-4" />
                Retomar
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={onPause}>
                <Pause className="mr-2 h-4 w-4" />
                Pausar
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
