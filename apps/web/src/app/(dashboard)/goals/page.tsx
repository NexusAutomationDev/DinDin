"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalList, GoalForm, GoalEditDialog } from "@/components/features/goals";
import { EmergencyFundCard } from "@/components/features/emergency-fund/EmergencyFundCard";
import { fetchGoalsWithOffline, createGoalWithOffline } from "@/lib/offline";
import { getEmergencyFundStatus } from "@/app/actions/emergency-fund";
import type { Goal, GoalType, EmergencyFundStatus } from "@dindin/shared";

export default function GoalsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [emergencyStatus, setEmergencyStatus] = useState<EmergencyFundStatus | null>(null);

  const loadGoals = useCallback(async () => {
    const [result, ef] = await Promise.all([
      fetchGoalsWithOffline(),
      getEmergencyFundStatus(),
    ]);
    setGoals(result.data);
    if (ef.success && ef.data) setEmergencyStatus(ef.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadGoals(); // eslint-disable-line react-hooks/set-state-in-effect -- intentional: initial data load
  }, [loadGoals]);

  const handleSave = (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    percentage: number;
    deadline: string;
    type: GoalType;
  }) => {
    startTransition(async () => {
      const result = await createGoalWithOffline({
        title: data.title,
        emoji: data.emoji,
        targetAmount: data.targetAmount,
        percentage: data.percentage,
        deadline: data.deadline,
        type: data.type,
      });

      if (result.success) {
        setFormOpen(false);

        const successMessage = `Meta "${data.title}" criada!`;
        if (result.isOffline) {
          toast.success(`${successMessage} (será sincronizada quando voltar online)`);
        } else {
          toast.success(successMessage);
        }

        loadGoals();
      } else {
        toast.error(result.error || "Erro ao criar meta");
      }
    });
  };

  const handleGoalClick = (goal: Goal) => {
    setSelectedGoal(goal);
    setEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div id="tour-goals-header" className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metas</h1>
          <p className="text-muted-foreground">
            {isLoading ? "..." : `${goals.length} metas`}
          </p>
        </div>
        <Button
          onClick={() => setFormOpen(true)}
          className="gap-1"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Nova meta
        </Button>
      </div>

      {/* Fundo de Emergência */}
      {emergencyStatus && (
        <EmergencyFundCard status={emergencyStatus} onSuccess={loadGoals} />
      )}

      {/* Lista */}
      <GoalList goals={goals} onGoalClick={handleGoalClick} isLoading={isLoading} />

      {/* Form */}
      <GoalForm open={formOpen} onOpenChange={setFormOpen} onSave={handleSave} />

      {/* Edit Dialog */}
      <GoalEditDialog
        goal={selectedGoal}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onUpdate={loadGoals}
      />
    </div>
  );
}
