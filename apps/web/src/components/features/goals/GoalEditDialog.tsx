"use client";

import { useState, useEffect, useTransition } from "react";
import { Loader2, Trash2, Plus, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/format";
import { updateGoal, deleteGoal } from "@/app/actions/goals";
import type { Goal, GoalType } from "@dindin/shared";
import { toast } from "sonner";

interface GoalEditDialogProps {
  goal: Goal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: () => void;
}

const emojiOptions = ["🎯", "💰", "🎮", "✈️", "📱", "🎁", "🏠", "🚗", "👕", "🍻"];

const typeOptions: { value: GoalType; label: string; description: string }[] = [
  { value: "weekly", label: "Semanal", description: "Meta pra essa semana" },
  { value: "monthly", label: "Mensal", description: "Meta do mes" },
  { value: "event", label: "Evento", description: "Meta pra uma ocasiao" },
];

type DialogView = "progress" | "edit" | "delete";

export function GoalEditDialog({
  goal,
  open,
  onOpenChange,
  onUpdate,
}: GoalEditDialogProps) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [amount, setAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<GoalType>("weekly");
  const [view, setView] = useState<DialogView>("progress");
  const [addAmount, setAddAmount] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (goal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form when dialog opens with new goal
      setTitle(goal.title);
      setEmoji(goal.emoji);
      setAmount((goal.targetAmount / 100).toFixed(2).replace(".", ","));
      setDeadline(goal.deadline);
      setType(goal.type);
      setView("progress");
      setAddAmount("");
    }
  }, [goal]);

  const handleAddProgress = (amountToAdd: number) => {
    if (!goal || amountToAdd <= 0) return;

    const newAmount = goal.currentAmount + amountToAdd;

    startTransition(async () => {
      const result = await updateGoal(goal.id, {
        currentAmount: newAmount,
      });

      if (result.success) {
        const wasCompleted = newAmount >= goal.targetAmount;
        toast.success(wasCompleted ? "Meta concluida! 🎉" : "Progresso adicionado!");
        onOpenChange(false);
        onUpdate?.();
      } else {
        toast.error(result.error || "Erro ao adicionar progresso");
      }
    });
  };

  const handleQuickAdd = (value: number) => {
    handleAddProgress(value * 100); // Convert to cents
  };

  const handleCustomAdd = () => {
    if (!addAmount) return;
    const value = Math.round(parseFloat(addAmount.replace(",", ".")) * 100);
    if (value > 0) {
      handleAddProgress(value);
    }
  };

  const handleSave = () => {
    if (!goal || !title || !amount || !deadline) return;

    const amountCents = Math.round(parseFloat(amount.replace(",", ".")) * 100);

    startTransition(async () => {
      const result = await updateGoal(goal.id, {
        title,
        emoji,
        targetAmount: amountCents,
        deadline,
        type,
      });

      if (result.success) {
        toast.success("Meta atualizada!");
        onOpenChange(false);
        onUpdate?.();
      } else {
        toast.error(result.error || "Erro ao atualizar meta");
      }
    });
  };

  const handleDelete = () => {
    if (!goal) return;

    startTransition(async () => {
      const result = await deleteGoal(goal.id);

      if (result.success) {
        toast.success("Meta excluida!");
        onOpenChange(false);
        onUpdate?.();
      } else {
        toast.error(result.error || "Erro ao excluir meta");
      }
    });
  };

  if (!goal) return null;

  const isValid = title && amount && deadline;
  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  const remaining = goal.targetAmount - goal.currentAmount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{goal.emoji}</span>
            {view === "progress" && goal.title}
            {view === "edit" && "Editar meta"}
            {view === "delete" && "Excluir meta"}
          </DialogTitle>
        </DialogHeader>

        {view === "progress" ? (
          <div className="py-2">
            {/* Progress display */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progresso</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress
                value={progress}
                className={`h-3 ${goal.isCompleted ? "[&>div]:bg-green-500" : ""}`}
              />
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-lg">
                  {formatMoney(goal.currentAmount)}
                </span>
                <span className="text-muted-foreground">
                  de {formatMoney(goal.targetAmount)}
                </span>
              </div>
              {!goal.isCompleted && remaining > 0 && (
                <p className="text-center text-muted-foreground text-sm">
                  Falta {formatMoney(remaining)} para bater a meta!
                </p>
              )}
              {goal.isCompleted && (
                <p className="text-center text-green-600 font-medium">
                  Meta concluida! 🎉
                </p>
              )}
            </div>

            {/* Quick add buttons */}
            {!goal.isCompleted && (
              <>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Adicionar valor
                </label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {[10, 20, 50, 100].map((value) => (
                    <Button
                      key={value}
                      variant="outline"
                      onClick={() => handleQuickAdd(value)}
                      disabled={isPending}
                      className="font-medium"
                    >
                      +{value}
                    </Button>
                  ))}
                </div>

                {/* Custom amount */}
                <div className="flex gap-2">
                  <Input
                    type="text"
                    inputMode="decimal"
                    placeholder="Outro valor"
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleCustomAdd}
                    disabled={!addAmount || isPending}
                  >
                    {isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </>
            )}

            {/* Footer actions */}
            <div className="flex gap-2 mt-6 pt-4 border-t">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setView("edit")}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                onClick={() => setView("delete")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : view === "delete" ? (
          <div className="py-4">
            <p className="text-center text-muted-foreground mb-4">
              Tem certeza que deseja excluir esta meta?
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setView("progress")}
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
        ) : view === "edit" ? (
          <>
            <div className="flex flex-col gap-5 pt-2">
              {/* Emoji */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Emoji
                </label>
                <div className="flex flex-wrap gap-2">
                  {emojiOptions.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEmoji(e)}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl text-xl transition-all",
                        emoji === e
                          ? "bg-primary ring-2 ring-primary ring-offset-2"
                          : "bg-muted hover:bg-muted/80"
                      )}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Titulo */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Qual a meta?
                </label>
                <Input
                  placeholder="Ex: Nao estourar no role"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Valor */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Quanto quer guardar? (R$)
                </label>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="200,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {/* Tipo */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Tipo de meta
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {typeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setType(opt.value)}
                      className={cn(
                        "rounded-xl p-2 text-left transition-all",
                        type === opt.value
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-muted/80"
                      )}
                    >
                      <p className="text-sm font-medium">{opt.label}</p>
                      <p className="text-xs opacity-70">{opt.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Data limite */}
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">
                  Ate quando?
                </label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="flex-row gap-2 sm:gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() => setView("progress")}
                disabled={isPending}
              >
                Voltar
              </Button>
              <Button
                onClick={handleSave}
                disabled={!isValid || isPending}
                className="flex-1"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Salvar alteracoes"
                )}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
