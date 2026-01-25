"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AmountInput } from "./AmountInput";
import { CategoryPicker } from "./CategoryPicker";
import {
  createScheduledTransaction,
  updateScheduledTransaction,
} from "@/app/actions/scheduled-transactions";
import type { ScheduledTransaction, TransactionType } from "@dindin/shared";

interface ScheduledTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  scheduled?: ScheduledTransaction | null;
}

function ScheduledTransactionForm({
  scheduled,
  onClose,
}: {
  scheduled?: ScheduledTransaction | null;
  onClose: () => void;
}) {
  const isEditing = !!scheduled;

  const [type, setType] = useState<TransactionType>(
    scheduled?.type || "expense"
  );
  const [amount, setAmount] = useState(scheduled?.amount || 0);
  const [description, setDescription] = useState(scheduled?.description || "");
  const [categoryId, setCategoryId] = useState(scheduled?.categoryId || "");
  const [scheduledDate, setScheduledDate] = useState<string>(
    scheduled?.scheduledDate || ""
  );
  const [isPending, startTransition] = useTransition();

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (!isEditing) {
      setCategoryId("");
    }
  };

  const getMinDate = () => {
    return format(new Date(), "yyyy-MM-dd");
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

    if (!scheduledDate) {
      toast.error("Selecione uma data");
      return;
    }

    const selectedDate = new Date(scheduledDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      toast.error("A data deve ser hoje ou no futuro");
      return;
    }

    startTransition(async () => {
      if (isEditing && scheduled) {
        const result = await updateScheduledTransaction(scheduled.id, {
          amount,
          description: description.trim(),
          categoryId,
          scheduledDate,
        });

        if (result.success) {
          toast.success("Transacao atualizada");
          onClose();
        } else {
          toast.error(result.error || "Erro ao salvar transacao");
        }
      } else {
        const result = await createScheduledTransaction({
          type,
          amount,
          description: description.trim(),
          categoryId,
          scheduledDate,
        });

        if (result.success) {
          toast.success("Transacao agendada");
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
          {isEditing ? "Editar transacao agendada" : "Agendar transacao"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Configurar transacao para uma data futura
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
            placeholder="Ex: Presente de aniversario, Viagem..."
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

        {/* Data */}
        <div>
          <label className="mb-2 block text-sm font-medium">Data</label>
          <input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            min={getMinDate()}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Quando a data chegar, a transacao sera lancada automaticamente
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
            "Agendar"
          )}
        </Button>
      </div>
    </>
  );
}

export function ScheduledTransactionDialog({
  open,
  onClose,
  scheduled,
}: ScheduledTransactionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        {open && (
          <ScheduledTransactionForm
            key={scheduled?.id || "new"}
            scheduled={scheduled}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
