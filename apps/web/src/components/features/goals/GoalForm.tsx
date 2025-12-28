"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { GoalType } from "@dindin/shared";

interface GoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    deadline: string;
    type: GoalType;
  }) => void;
}

const emojiOptions = ["🎯", "💰", "🎮", "✈️", "📱", "🎁", "🏠", "🚗", "👕", "🍻"];

const typeOptions: { value: GoalType; label: string; description: string }[] = [
  { value: "weekly", label: "Semanal", description: "Meta pra essa semana" },
  { value: "monthly", label: "Mensal", description: "Meta do mes" },
  { value: "event", label: "Evento", description: "Meta pra uma ocasiao" },
];

export function GoalForm({ open, onOpenChange, onSave }: GoalFormProps) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [amount, setAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<GoalType>("weekly");

  const handleSubmit = () => {
    if (title && amount && deadline) {
      const amountCents = Math.round(parseFloat(amount.replace(",", ".")) * 100);
      onSave({
        title,
        emoji,
        targetAmount: amountCents,
        deadline,
        type,
      });
      // Reset
      setTitle("");
      setEmoji("🎯");
      setAmount("");
      setDeadline("");
      setType("weekly");
    }
  };

  const isValid = title && amount && deadline;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="text-xl">🎯 Nova meta</SheetTitle>
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-5 overflow-y-auto">
          {/* Emoji */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Escolha um emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition-all",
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
              className="h-12"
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
              className="h-12"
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
                    "rounded-xl p-3 text-left transition-all",
                    type === opt.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <p className="font-medium">{opt.label}</p>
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
              className="h-12"
            />
          </div>

          {/* Botao */}
          <Button
            onClick={handleSubmit}
            disabled={!isValid}
            size="lg"
            className="mt-4 h-14 text-lg"
          >
            Criar meta
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
