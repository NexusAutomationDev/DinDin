"use client";

import { MoreHorizontal, XCircle, Trash2, Pencil, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ScheduledTransaction } from "@dindin/shared";

interface ScheduledTransactionCardProps {
  scheduled: ScheduledTransaction;
  onCancel: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ScheduledTransactionCard({
  scheduled,
  onCancel,
  onEdit,
  onDelete,
}: ScheduledTransactionCardProps) {
  const isPending = scheduled.status === "pending";
  const isCancelled = scheduled.status === "cancelled";
  const isCompleted = scheduled.status === "completed";
  const isExpense = scheduled.type === "expense";

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    });
  };

  const getStatusLabel = () => {
    if (isCancelled) return "Cancelada";
    if (isCompleted) return "Concluida";
    return null;
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border bg-card p-4 transition-opacity",
        (isCancelled || isCompleted) && "opacity-50"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-2xl">
          {scheduled.category?.emoji || "📅"}
        </div>
        <div>
          <p className="font-medium">{scheduled.description}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(scheduled.scheduledDate)}</span>
            {scheduled.category && (
              <>
                <span>-</span>
                <span>{scheduled.category.name}</span>
              </>
            )}
            {getStatusLabel() && (
              <span className="text-xs">({getStatusLabel()})</span>
            )}
          </div>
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
          {formatCurrency(scheduled.amount)}
        </span>

        {isPending && (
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
              <DropdownMenuItem onClick={onCancel}>
                <XCircle className="mr-2 h-4 w-4" />
                Cancelar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
