"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AmountInput } from "./AmountInput";
import { CategoryPicker } from "./CategoryPicker";
import {
  createRecurringTransaction,
  updateRecurringTransaction,
} from "@/app/actions/recurring-transactions";
import type { RecurringTransaction, TransactionType } from "@dindin/shared";

interface RecurringTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  recurring?: RecurringTransaction | null;
}

function RecurringTransactionForm({
  recurring,
  onClose,
}: {
  recurring?: RecurringTransaction | null;
  onClose: () => void;
}) {
  const isEditing = !!recurring;

  const [type, setType] = useState<TransactionType>(
    recurring?.type || "expense"
  );
  const [amount, setAmount] = useState(recurring?.amount || 0);
  const [description, setDescription] = useState(recurring?.description || "");
  const [categoryId, setCategoryId] = useState(recurring?.categoryId || "");
  const [dayOfMonth, setDayOfMonth] = useState(
    recurring?.dayOfMonth || new Date().getDate()
  );
  const [isPending, startTransition] = useTransition();

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (!isEditing) {
      setCategoryId("");
    }
  };

  const handleSubmit = () => {
    if (amount <= 0) {
      toast.error("Informe um valor");
      return;
    }

    if (!categoryId) {
      toast.error("Selecione uma categoria");
      return;
    }

    if (!description.trim()) {
      toast.error("Informe uma descricao");
      return;
    }

    startTransition(async () => {
      if (isEditing && recurring) {
        const result = await updateRecurringTransaction(recurring.id, {
          amount,
          description: description.trim(),
          categoryId,
          dayOfMonth,
        });

        if (result.success) {
          toast.success("Transacao atualizada");
          onClose();
        } else {
          toast.error(result.error || "Erro ao salvar transacao");
        }
      } else {
        const result = await createRecurringTransaction({
          type,
          amount,
          description: description.trim(),
          categoryId,
          dayOfMonth,
        });

        if (result.success) {
          toast.success("Transacao fixa criada");
          onClose();
        } else {
          toast.error(result.error || "Erro ao salvar transacao");
        }
      }
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Editar transacao fixa" : "Nova transacao fixa"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Configurar transacao que repete todo mes
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-6 py-4">
        {/* Tipo */}
        {!isEditing && (
          <Tabs value={type} onValueChange={(v) => handleTypeChange(v as TransactionType)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="expense">Gasto</TabsTrigger>
              <TabsTrigger value="income">Entrada</TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {/* Valor */}
        <div>
          <label className="mb-2 block text-sm font-medium">Valor</label>
          <AmountInput type={type} value={amount} onChange={setAmount} />
        </div>

        {/* Descricao */}
        <div>
          <label className="mb-2 block text-sm font-medium">Descricao</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Aluguel, Salario, Netflix..."
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            maxLength={200}
          />
        </div>

        {/* Categoria */}
        <div>
          <label className="mb-2 block text-sm font-medium">Categoria</label>
          <CategoryPicker
            type={type}
            selected={categoryId}
            onSelect={(cat) => setCategoryId(cat.id)}
          />
        </div>

        {/* Dia do mes */}
        <div>
          <label className="mb-2 block text-sm font-medium">Dia do mes</label>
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
          <p className="mt-1 text-xs text-muted-foreground">
            Se o mes nao tiver esse dia, usamos o ultimo dia do mes
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onClose} className="flex-1">
          Cancelar
        </Button>
        <Button onClick={handleSubmit} disabled={isPending} className="flex-1">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : isEditing ? (
            "Salvar"
          ) : (
            "Criar"
          )}
        </Button>
      </div>
    </>
  );
}

export function RecurringTransactionDialog({
  open,
  onClose,
  recurring,
}: RecurringTransactionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        {open && (
          <RecurringTransactionForm
            key={recurring?.id || "new"}
            recurring={recurring}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
