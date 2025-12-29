"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStreak } from "@/hooks";

export function StreakBadge() {
  const { data: streak, isLoading } = useStreak();

  if (isLoading) {
    return <Skeleton className="h-20 w-full rounded-xl md:h-24" />;
  }

  if (!streak || streak.currentStreak === 0) return null;

  const { currentStreak, isActiveToday } = streak;

  return (
    <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
      <CardContent className="flex items-center justify-between p-3 md:p-4">
        <div className="flex items-center gap-2 md:gap-3">
          <span className="text-2xl md:text-3xl">🔥</span>
          <div>
            <p className="text-xl font-bold md:text-2xl">{currentStreak} dias</p>
            <p className="text-xs text-orange-100 md:text-sm">Streak de controle!</p>
          </div>
        </div>
        {isActiveToday && (
          <div className="rounded-full bg-white/20 px-2 py-0.5 text-xs md:px-3 md:py-1 md:text-sm">
            Ativo hoje ✓
          </div>
        )}
      </CardContent>
    </Card>
  );
}
