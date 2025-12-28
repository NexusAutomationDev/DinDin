"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalList, GoalForm } from "@/components/features/goals";
import { useGoals, useCreateGoal } from "@/hooks";
import type { Goal, GoalType } from "@dindin/shared";

export default function GoalsPage() {
  const [formOpen, setFormOpen] = useState(false);

  const { data: goals = [], isLoading } = useGoals();
  const createGoal = useCreateGoal();

  const handleSave = async (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    deadline: string;
    type: GoalType;
  }) => {
    try {
      await createGoal.mutateAsync({
        title: data.title,
        emoji: data.emoji,
        targetAmount: data.targetAmount,
        deadline: data.deadline,
        type: data.type,
      });
      setFormOpen(false);
      toast.success(`Meta "${data.title}" criada!`);
    } catch {
      toast.error("Erro ao criar meta");
    }
  };

  const handleGoalClick = (goal: Goal) => {
    if (goal.isCompleted) {
      toast.success(`Parabens! Voce bateu a meta "${goal.title}"`);
    } else {
      toast.info(`${goal.emoji} ${goal.title}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metas</h1>
          <p className="text-muted-foreground">
            {isLoading ? "..." : `${goals.length} metas`}
          </p>
        </div>
        <Button
          onClick={() => setFormOpen(true)}
          className="gap-1"
          disabled={createGoal.isPending}
        >
          {createGoal.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Nova meta
        </Button>
      </div>

      {/* Lista */}
      <GoalList goals={goals} onGoalClick={handleGoalClick} isLoading={isLoading} />

      {/* Form */}
      <GoalForm open={formOpen} onOpenChange={setFormOpen} onSave={handleSave} />
    </div>
  );
}
