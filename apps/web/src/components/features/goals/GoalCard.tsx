"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMoney } from "@/lib/format";
import { Check } from "lucide-react";
import type { Goal } from "@dindin/shared";

interface GoalCardProps {
  goal: Goal;
  onClick?: () => void;
}

export function GoalCard({ goal, onClick }: GoalCardProps) {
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

  const typeLabel = {
    weekly: "Semanal",
    monthly: "Mensal",
    event: "Evento",
  };

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isCompleted ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{goal.emoji}</span>
            <div>
              <h3 className="font-semibold">{goal.title}</h3>
              <p className="text-xs text-muted-foreground">
                {typeLabel[goal.type]} • {formatDeadline(goal.deadline)}
              </p>
            </div>
          </div>
          {isCompleted && (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
              <Check className="h-4 w-4 text-white" />
            </div>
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
  );
}
