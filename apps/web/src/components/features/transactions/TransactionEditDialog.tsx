"use client";

import { useState, useEffect, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryPicker } from "./CategoryPicker";
import { AmountInput } from "./AmountInput";
import { updateTransaction, deleteTransaction } from "@/app/actions/transactions";
import { createRecurringTransaction } from "@/app/actions/recurring-transactions";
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
  const [isRecurring, setIsRecurring] = useState(false);
  const [dayOfMonth, setDayOfMonth] = useState(new Date().getDate());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (transaction) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form when dialog opens with new transaction
      setAmount(transaction.amount);
      setCategoryId(transaction.categoryId);
      setDescription(transaction.description || "");
      setIsRecurring(false);
      setDayOfMonth(new Date().getDate());
      setShowDeleteConfirm(false);
    }
  }, [transaction]);

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
  };

  const handleSave = () => {
    if (!transaction || !categoryId) return;

    startTransition(async () => {
      if (isRecurring) {
        // Converter para transação fixa: criar recorrente e deletar a original
        const createResult = await createRecurringTransaction({
          type: transaction.type,
          amount,
          categoryId,
          description: description || (transaction.type === "expense" ? "Gasto fixo" : "Entrada fixa"),
          dayOfMonth,
        });

        if (createResult.success) {
          // Deletar a transação original
          await deleteTransaction(transaction.id);
          toast.success("Convertido para transação fixa!");
          onOpenChange(false);
        } else {
          toast.error(createResult.error || "Erro ao criar transação fixa");
        }
      } else {
        const result = await updateTransaction(transaction.id, {
          amount,
          categoryId,
          description,
        });

        if (result.success) {
          toast.success("Transação atualizada!");
          onOpenChange(false);
        } else {
          toast.error(result.error || "Erro ao atualizar transação");
        }
      }
    });
  };

  const handleDelete = () => {
    if (!transaction) return;

    startTransition(async () => {
      const result = await deleteTransaction(transaction.id);

      if (result.success) {
        toast.success("Transação excluída!");
        onOpenChange(false);
      } else {
        toast.error(result.error || "Erro ao excluir transação");
      }
    });
  };

  if (!transaction) return null;

  const isValid = amount > 0 && categoryId;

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
          <DialogDescription className="sr-only">
            Editar valor, categoria e descrição da transação
          </DialogDescription>
        </DialogHeader>

        {showDeleteConfirm ? (
          <div className="py-4">
            <p className="text-center text-muted-foreground mb-4">
              Tem certeza que deseja excluir esta transação?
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
                {isPending ? (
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

              {/* Descrição */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Descrição {isRecurring ? "" : "(opcional)"}
                </label>
                <Input
                  placeholder={
                    transaction.type === "expense" ? "Ex: Almoço" : "Ex: Salário"
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Toggle recorrente */}
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-medium">Transação fixa?</p>
                  <p className="text-sm text-muted-foreground">
                    Repete todo mês automaticamente
                  </p>
                </div>
                <Switch
                  checked={isRecurring}
                  onCheckedChange={setIsRecurring}
                />
              </div>

              {/* Dia do mês (quando recorrente) */}
              {isRecurring && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-muted-foreground">
                    Dia do mês
                  </label>
                  <Select
                    value={String(dayOfMonth)}
                    onValueChange={(v) => setDayOfMonth(Number(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                        <SelectItem key={day} value={String(day)}>
                          Dia {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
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
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isRecurring ? (
                  "Converter para fixa"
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
