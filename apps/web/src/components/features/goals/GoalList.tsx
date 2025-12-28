"use client";

import { GoalCard } from "./GoalCard";
import type { Goal } from "@dindin/shared";

interface GoalListProps {
  goals: Goal[];
  onGoalClick?: (goal: Goal) => void;
}

export function GoalList({ goals, onGoalClick }: GoalListProps) {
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
    <div className="space-y-6">
      {activeGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Ativas</h3>
          {activeGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onClick={() => onGoalClick?.(goal)} />
          ))}
        </div>
      )}

      {completedGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            Concluidas 🎉
          </h3>
          {completedGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onClick={() => onGoalClick?.(goal)} />
          ))}
        </div>
      )}
    </div>
  );
}
