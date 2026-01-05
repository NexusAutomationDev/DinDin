"use client";

import { useState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RecurringTransactionCard } from "./RecurringTransactionCard";
import { RecurringTransactionDialog } from "./RecurringTransactionDialog";
import {
  getRecurringTransactions,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
  deleteRecurringTransaction,
} from "@/app/actions/recurring-transactions";
import type { RecurringTransaction, PaginatedResponse } from "@dindin/shared";

export function RecurringTransactionList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] =
    useState<RecurringTransaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [data, setData] = useState<PaginatedResponse<RecurringTransaction> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const loadData = () => {
    getRecurringTransactions().then((result) => {
      if (result.success && result.data) {
        setData(result.data);
      }
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePause = (id: string) => {
    startTransition(async () => {
      const result = await pauseRecurringTransaction(id);
      if (result.success) {
        toast.success("Transação pausada");
        loadData();
      } else {
        toast.error(result.error || "Erro ao pausar transação");
      }
    });
  };

  const handleResume = (id: string) => {
    startTransition(async () => {
      const result = await resumeRecurringTransaction(id);
      if (result.success) {
        toast.success("Transação retomada");
        loadData();
      } else {
        toast.error(result.error || "Erro ao retomar transação");
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;

    startTransition(async () => {
      const result = await deleteRecurringTransaction(deletingId);
      if (result.success) {
        toast.success("Transação excluída");
        setDeletingId(null);
        loadData();
      } else {
        toast.error(result.error || "Erro ao excluir transação");
      }
    });
  };

  const handleEdit = (recurring: RecurringTransaction) => {
    setEditingRecurring(recurring);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRecurring(null);
    loadData();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const recurring = data?.data || [];
  const activeCount = recurring.filter((r) => r.status === "active").length;
  const pausedCount = recurring.filter((r) => r.status === "paused").length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Transações Fixas</h3>
          <p className="text-sm text-muted-foreground">
            {activeCount} ativa{activeCount !== 1 && "s"}
            {pausedCount > 0 && `, ${pausedCount} pausada${pausedCount !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Nova fixa
        </Button>
      </div>

      {/* Lista */}
      {recurring.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-2xl">📅</p>
          <p className="mt-2 font-medium">Nenhuma transação fixa</p>
          <p className="text-sm text-muted-foreground">
            Adicione salário, aluguel, assinaturas...
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setIsDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {recurring.map((item) => (
            <RecurringTransactionCard
              key={item.id}
              recurring={item}
              onPause={() => handlePause(item.id)}
              onResume={() => handleResume(item.id)}
              onEdit={() => handleEdit(item)}
              onDelete={() => setDeletingId(item.id)}
            />
          ))}
        </div>
      )}

      {/* Dialog criar/editar */}
      <RecurringTransactionDialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        recurring={editingRecurring}
      />

      {/* Alert de delete */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir transação fixa?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso não afeta as transações já geradas. Essa ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Excluir"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
