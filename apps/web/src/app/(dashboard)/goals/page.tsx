"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalList, GoalForm } from "@/components/features/goals";
import { mockGoals } from "@/lib/mock";
import type { Goal, GoalType } from "@dindin/shared";

export default function GoalsPage() {
  const [formOpen, setFormOpen] = useState(false);

  const handleSave = (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    deadline: string;
    type: GoalType;
  }) => {
    setFormOpen(false);
    toast.success(`Meta "${data.title}" criada! 🎯`);
  };

  const handleGoalClick = (goal: Goal) => {
    if (goal.isCompleted) {
      toast.success(`Parabens! Voce bateu a meta "${goal.title}" 🎉`);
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
          <p className="text-muted-foreground">Suas metas rapidas</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-1">
          <Plus className="h-4 w-4" />
          Nova meta
        </Button>
      </div>

      {/* Lista */}
      <GoalList goals={mockGoals} onGoalClick={handleGoalClick} />

      {/* Form */}
      <GoalForm open={formOpen} onOpenChange={setFormOpen} onSave={handleSave} />
    </div>
  );
}
