"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { haptics } from "@/lib/haptics";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { createRecurringTransaction } from "@/app/actions/recurring-transactions";
import { createScheduledTransaction } from "@/app/actions/scheduled-transactions";
import type { TransactionType, Category } from "@dindin/shared";

interface QuickAddSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: TransactionType;
  onSave: (data: { amount: number; categoryId: string; description: string }) => void;
  initialAmount?: number;
  initialDescription?: string;
}

export function QuickAddSheet({
  open,
  onOpenChange,
  type,
  onSave,
  initialAmount,
  initialDescription,
}: QuickAddSheetProps) {
  const [amount, setAmount] = useState(initialAmount ?? 0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [isRecurring, setIsRecurring] = useState(false);
  const [dayOfMonth, setDayOfMonth] = useState(new Date().getDate());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [isPending, startTransition] = useTransition();

  const isScheduled = () => {
    const today = new Date().toISOString().split("T")[0];
    return selectedDate > today;
  };

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
  };

  const resetForm = () => {
    setAmount(0);
    setCategoryId(null);
    setDescription("");
    setIsRecurring(false);
    setDayOfMonth(new Date().getDate());
    setSelectedDate(new Date().toISOString().split("T")[0]);
  };

  const handleSubmit = () => {
    if (amount > 0 && categoryId) {
      if (isRecurring) {
        startTransition(async () => {
          const result = await createRecurringTransaction({
            type,
            amount,
            categoryId,
            description: description || (type === "expense" ? "Gasto fixo" : "Entrada fixa"),
            dayOfMonth,
          });

          if (result.success) {
            haptics.success();
            toast.success("Transação fixa criada!");
            resetForm();
            onOpenChange(false);
          } else {
            haptics.error();
            toast.error(result.error || "Erro ao criar transação fixa");
          }
        });
      } else if (isScheduled()) {
        // Transação agendada para data futura
        startTransition(async () => {
          const result = await createScheduledTransaction({
            type,
            amount,
            categoryId,
            description: description || (type === "expense" ? "Gasto agendado" : "Entrada agendada"),
            scheduledDate: selectedDate,
          });

          if (result.success) {
            haptics.success();
            toast.success("Transação agendada criada!");
            resetForm();
            onOpenChange(false);
          } else {
            haptics.error();
            toast.error(result.error || "Erro ao criar transação agendada");
          }
        });
      } else {
        haptics.success();
        onSave({ amount, categoryId, description });
        resetForm();
      }
    }
  };

  const isValid = amount > 0 && categoryId;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === "expense" ? (
              <>
                <span className="text-red-500">➖</span>
                Registrar gasto
              </>
            ) : (
              <>
                <span className="text-green-500">➕</span>
                Registrar entrada
              </>
            )}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Adicionar valor, categoria e descrição
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 pt-2">
          {/* Valor */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Quanto?
            </label>
            <AmountInput type={type} value={amount} onChange={setAmount} />
          </div>

          {/* Categoria */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Categoria
            </label>
            <CategoryPicker
              type={type}
              selected={categoryId}
              onSelect={handleCategorySelect}
            />
          </div>

          {/* Descrição */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Descrição {isRecurring || isScheduled() ? "" : "(opcional)"}
            </label>
            <Input
              placeholder={type === "expense" ? "Ex: Almoço, Netflix..." : "Ex: Salário, Freela..."}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Data */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Data
            </label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              disabled={isRecurring}
            />
            {isScheduled() && !isRecurring && (
              <p className="mt-1 text-xs text-amber-600">
                📅 Data futura - será criada como transação agendada
              </p>
            )}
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

          {/* Botao */}
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isPending}
            className="w-full"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : isRecurring ? (
              "Criar transação fixa"
            ) : isScheduled() ? (
              "Agendar transação"
            ) : type === "expense" ? (
              "Registrar gasto"
            ) : (
              "Registrar entrada"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
