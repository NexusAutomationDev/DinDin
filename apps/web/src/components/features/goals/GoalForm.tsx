"use client";

import { useState } from "react";
import { motion } from "framer-motion";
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
import { cn } from "@/lib/utils";
import { haptics } from "@/lib/haptics";
import type { GoalType } from "@dindin/shared";

interface GoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    percentage: number;
    deadline: string;
    type: GoalType;
  }) => void;
}

const emojiOptions = ["🎯", "💰", "🎮", "✈️", "📱", "🎁", "🏠", "🚗", "👕", "🍻"];

const typeOptions: { value: GoalType; label: string; description: string }[] = [
  { value: "weekly", label: "Semanal", description: "Meta pra essa semana" },
  { value: "monthly", label: "Mensal", description: "Meta do mês" },
  { value: "event", label: "Evento", description: "Meta pra uma ocasião" },
];

const percentageOptions = [
  { value: 10, label: "10%" },
  { value: 20, label: "20%" },
  { value: 30, label: "30%" },
  { value: 50, label: "50%" },
  { value: 100, label: "100%" },
];

export function GoalForm({ open, onOpenChange, onSave }: GoalFormProps) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [amount, setAmount] = useState("");
  const [percentage, setPercentage] = useState(20);
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<GoalType>("weekly");

  const handleSubmit = () => {
    if (title && amount && deadline && percentage) {
      haptics.success();
      const amountCents = Math.round(parseFloat(amount.replace(",", ".")) * 100);
      onSave({
        title,
        emoji,
        targetAmount: amountCents,
        percentage,
        deadline,
        type,
      });
      // Reset
      setTitle("");
      setEmoji("🎯");
      setAmount("");
      setPercentage(20);
      setDeadline("");
      setType("weekly");
    }
  };

  const isValid = title && amount && deadline && percentage;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            Nova meta
          </DialogTitle>
          <DialogDescription className="sr-only">
            Criar uma nova meta financeira
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 pt-2">
          {/* Emoji */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Escolha um emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map((e, index) => (
                <motion.button
                  key={e}
                  type="button"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, type: "spring", stiffness: 300 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    haptics.selection();
                    setEmoji(e);
                  }}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl text-xl transition-all",
                    emoji === e
                      ? "bg-primary ring-2 ring-primary ring-offset-2"
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  {e}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Titulo */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Qual a meta?
            </label>
            <Input
              placeholder="Ex: Não estourar no rolê"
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

          {/* Percentual do saldo */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Quanto do seu saldo vai pra essa meta?
            </label>
            <p className="mb-3 text-xs text-muted-foreground">
              Ex: se você tem R$100 e escolher 20%, R$20 vão pra essa meta
            </p>
            <div className="flex flex-wrap gap-2">
              {percentageOptions.map((opt) => (
                <motion.button
                  key={opt.value}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    haptics.selection();
                    setPercentage(opt.value);
                  }}
                  className={cn(
                    "rounded-xl px-4 py-2 text-sm font-medium transition-all",
                    percentage === opt.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tipo */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Tipo de meta
            </label>
            <div className="grid grid-cols-3 gap-2">
              {typeOptions.map((opt) => (
                <motion.button
                  key={opt.value}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    haptics.selection();
                    setType(opt.value);
                  }}
                  className={cn(
                    "rounded-xl p-2 text-left transition-all",
                    type === opt.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <p className="text-sm font-medium">{opt.label}</p>
                  <p className="text-xs opacity-70">{opt.description}</p>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Data limite */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Até quando?
            </label>
            <Input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button
            onClick={handleSubmit}
            disabled={!isValid}
            className="w-full"
          >
            Criar meta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
