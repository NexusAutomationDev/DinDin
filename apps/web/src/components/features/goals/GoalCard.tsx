"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMoney } from "@/lib/format";
import { haptics } from "@/lib/haptics";
import { Check } from "lucide-react";
import type { Goal } from "@dindin/shared";

interface GoalCardProps {
  goal: Goal;
  onClick?: () => void;
  index?: number;
}

export function GoalCard({ goal, onClick, index = 0 }: GoalCardProps) {
  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  const remaining = goal.targetAmount - goal.currentAmount;
  const isCompleted = goal.isCompleted;

  const formatDeadline = (date: string) => {
    const d = new Date(date + "T12:00:00");
    const now = new Date();
    const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diff < 0) return "Vencida";
    if (diff === 0) return "Hoje";
    if (diff === 1) return "Amanha";
    if (diff <= 7) return `${diff} dias`;
    return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
  };

  const percentageLabel = goal.percentage ? `${goal.percentage}% do saldo` : "";

  const handleClick = () => {
    haptics.selection();
    onClick?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className={`cursor-pointer transition-shadow hover:shadow-md ${
          isCompleted ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30" : ""
        }`}
        onClick={handleClick}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <motion.span
                className="text-3xl"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: index * 0.1 + 0.2 }}
              >
                {goal.emoji}
              </motion.span>
              <div>
                <h3 className="font-semibold">{goal.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {percentageLabel} • {formatDeadline(goal.deadline)}
                </p>
              </div>
            </div>
            {isCompleted && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500"
              >
                <Check className="h-4 w-4 text-white" />
              </motion.div>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progresso</span>
              <span className="font-medium">{Math.round(progress)}%</span>
            </div>
            <Progress
              value={progress}
              className={`h-2 ${isCompleted ? "[&>div]:bg-green-500" : ""}`}
            />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {formatMoney(goal.currentAmount)} de {formatMoney(goal.targetAmount)}
              </span>
              {!isCompleted && remaining > 0 && (
                <span className="text-muted-foreground">
                  Falta {formatMoney(remaining)}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
