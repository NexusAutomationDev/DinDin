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
import { ScheduledTransactionCard } from "./ScheduledTransactionCard";
import { ScheduledTransactionDialog } from "./ScheduledTransactionDialog";
import {
  getScheduledTransactions,
  cancelScheduledTransaction,
  deleteScheduledTransaction,
} from "@/app/actions/scheduled-transactions";
import type { ScheduledTransaction, PaginatedResponse } from "@dindin/shared";

export function ScheduledTransactionList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingScheduled, setEditingScheduled] =
    useState<ScheduledTransaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [data, setData] = useState<PaginatedResponse<ScheduledTransaction> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const loadData = () => {
    getScheduledTransactions().then((result) => {
      if (result.success && result.data) {
        setData(result.data);
      }
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = (id: string) => {
    startTransition(async () => {
      const result = await cancelScheduledTransaction(id);
      if (result.success) {
        toast.success("Transacao cancelada");
        loadData();
      } else {
        toast.error(result.error || "Erro ao cancelar transacao");
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;

    startTransition(async () => {
      const result = await deleteScheduledTransaction(deletingId);
      if (result.success) {
        toast.success("Transacao excluida");
        setDeletingId(null);
        loadData();
      } else {
        toast.error(result.error || "Erro ao excluir transacao");
      }
    });
  };

  const handleEdit = (scheduled: ScheduledTransaction) => {
    setEditingScheduled(scheduled);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingScheduled(null);
    loadData();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const scheduled = data?.data || [];
  const pendingCount = scheduled.filter((s) => s.status === "pending").length;
  const completedCount = scheduled.filter((s) => s.status === "completed").length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Transacoes Agendadas</h3>
          <p className="text-sm text-muted-foreground">
            {pendingCount} pendente{pendingCount !== 1 && "s"}
            {completedCount > 0 && `, ${completedCount} concluida${completedCount !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Agendar
        </Button>
      </div>

      {/* Lista */}
      {scheduled.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-2xl">📅</p>
          <p className="mt-2 font-medium">Nenhuma transacao agendada</p>
          <p className="text-sm text-muted-foreground">
            Agende gastos ou entradas futuras
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setIsDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Agendar
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {scheduled.map((item) => (
            <ScheduledTransactionCard
              key={item.id}
              scheduled={item}
              onCancel={() => handleCancel(item.id)}
              onEdit={() => handleEdit(item)}
              onDelete={() => setDeletingId(item.id)}
            />
          ))}
        </div>
      )}

      {/* Dialog criar/editar */}
      <ScheduledTransactionDialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        scheduled={editingScheduled}
      />

      {/* Alert de delete */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir transacao agendada?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa acao nao pode ser desfeita.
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
