"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStreak } from "@/hooks";

export function StreakBadge() {
  const { data: streak, isLoading } = useStreak();

  if (isLoading) {
    return <Skeleton className="h-24 w-full rounded-xl" />;
  }

  if (!streak || streak.currentStreak === 0) return null;

  const { currentStreak, isActiveToday } = streak;

  return (
    <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🔥</span>
          <div>
            <p className="text-2xl font-bold">{currentStreak} dias</p>
            <p className="text-sm text-orange-100">Streak de controle!</p>
          </div>
        </div>
        {isActiveToday && (
          <div className="rounded-full bg-white/20 px-3 py-1 text-sm">
            Ativo hoje ✓
          </div>
        )}
      </CardContent>
    </Card>
  );
}
