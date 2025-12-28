"use client";

import { useState, useEffect } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryPicker } from "./CategoryPicker";
import { AmountInput } from "./AmountInput";
import { useUpdateTransaction, useDeleteTransaction } from "@/hooks";
import type { Transaction, Category } from "@dindin/shared";
import { toast } from "sonner";

interface TransactionEditDialogProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionEditDialog({
  transaction,
  open,
  onOpenChange,
}: TransactionEditDialogProps) {
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  useEffect(() => {
    if (transaction) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form when dialog opens with new transaction
      setAmount(transaction.amount);
      setCategoryId(transaction.categoryId);
      setDescription(transaction.description || "");
      setShowDeleteConfirm(false);
    }
  }, [transaction]);

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
  };

  const handleSave = async () => {
    if (!transaction || !categoryId) return;

    try {
      await updateTransaction.mutateAsync({
        id: transaction.id,
        data: {
          amount,
          categoryId,
          description,
        },
      });
      toast.success("Transacao atualizada!");
      onOpenChange(false);
    } catch {
      toast.error("Erro ao atualizar transacao");
    }
  };

  const handleDelete = async () => {
    if (!transaction) return;

    try {
      await deleteTransaction.mutateAsync(transaction.id);
      toast.success("Transacao excluida!");
      onOpenChange(false);
    } catch {
      toast.error("Erro ao excluir transacao");
    }
  };

  if (!transaction) return null;

  const isValid = amount > 0 && categoryId;
  const isPending = updateTransaction.isPending || deleteTransaction.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {transaction.type === "expense" ? (
              <>
                <span className="text-red-500">➖</span>
                Editar gasto
              </>
            ) : (
              <>
                <span className="text-green-500">➕</span>
                Editar entrada
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {showDeleteConfirm ? (
          <div className="py-4">
            <p className="text-center text-muted-foreground mb-4">
              Tem certeza que deseja excluir esta transacao?
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={isPending}
              >
                {deleteTransaction.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Excluir"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-5 pt-2">
              {/* Valor */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Quanto?
                </label>
                <AmountInput
                  type={transaction.type}
                  value={amount}
                  onChange={setAmount}
                />
              </div>

              {/* Categoria */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Categoria
                </label>
                <CategoryPicker
                  type={transaction.type}
                  selected={categoryId}
                  onSelect={handleCategorySelect}
                />
              </div>

              {/* Descricao */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Descricao (opcional)
                </label>
                <Input
                  placeholder={
                    transaction.type === "expense" ? "Ex: Almoco" : "Ex: Salario"
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="flex-row gap-2 sm:gap-2">
              <Button
                variant="outline"
                size="icon"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                onClick={handleSave}
                disabled={!isValid || isPending}
                className="flex-1"
              >
                {updateTransaction.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Salvar alteracoes"
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
