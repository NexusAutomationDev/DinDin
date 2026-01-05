"use client";

import { GoalCard } from "./GoalCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Goal } from "@dindin/shared";

interface GoalListProps {
  goals: Goal[];
  onGoalClick?: (goal: Goal) => void;
  isLoading?: boolean;
}

export function GoalList({ goals, onGoalClick, isLoading }: GoalListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-2 w-full mt-3 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (goals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <span className="text-5xl">🎯</span>
        <p className="mt-4 text-lg font-medium">Nenhuma meta ainda</p>
        <p className="text-muted-foreground">Crie sua primeira meta!</p>
      </div>
    );
  }

  const activeGoals = goals.filter((g) => !g.isCompleted);
  const completedGoals = goals.filter((g) => g.isCompleted);

  return (
    <div id="tour-goals-list" className="space-y-6">
      {activeGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Ativas</h3>
          {activeGoals.map((goal, index) => (
            <GoalCard key={goal.id} goal={goal} onClick={() => onGoalClick?.(goal)} index={index} />
          ))}
        </div>
      )}

      {completedGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            Concluidas 🎉
          </h3>
          {completedGoals.map((goal, index) => (
            <GoalCard key={goal.id} goal={goal} onClick={() => onGoalClick?.(goal)} index={index + activeGoals.length} />
          ))}
        </div>
      )}
    </div>
  );
}
