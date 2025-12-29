"use client";

import { useState } from "react";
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
  useRecurringTransactions,
  usePauseRecurringTransaction,
  useResumeRecurringTransaction,
  useDeleteRecurringTransaction,
} from "@/hooks";
import type { RecurringTransaction } from "@dindin/shared";

export function RecurringTransactionList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] =
    useState<RecurringTransaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading } = useRecurringTransactions();
  const pauseMutation = usePauseRecurringTransaction();
  const resumeMutation = useResumeRecurringTransaction();
  const deleteMutation = useDeleteRecurringTransaction();

  const handlePause = async (id: string) => {
    try {
      await pauseMutation.mutateAsync(id);
      toast.success("Transacao pausada");
    } catch {
      toast.error("Erro ao pausar transacao");
    }
  };

  const handleResume = async (id: string) => {
    try {
      await resumeMutation.mutateAsync(id);
      toast.success("Transacao retomada");
    } catch {
      toast.error("Erro ao retomar transacao");
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await deleteMutation.mutateAsync(deletingId);
      toast.success("Transacao excluida");
      setDeletingId(null);
    } catch {
      toast.error("Erro ao excluir transacao");
    }
  };

  const handleEdit = (recurring: RecurringTransaction) => {
    setEditingRecurring(recurring);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRecurring(null);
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
          <h3 className="text-lg font-semibold">Transacoes Fixas</h3>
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
          <p className="mt-2 font-medium">Nenhuma transacao fixa</p>
          <p className="text-sm text-muted-foreground">
            Adicione salario, aluguel, assinaturas...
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
            <AlertDialogTitle>Excluir transacao fixa?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso nao afeta as transacoes ja geradas. Essa acao nao pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
