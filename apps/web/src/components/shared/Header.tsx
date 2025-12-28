"use client";

import { useStreak } from "@/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "./ThemeToggle";
import { ProfileDropdown } from "./ProfileDropdown";

export function Header() {
  const { data: streak, isLoading } = useStreak();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20">
            <span className="text-lg">💰</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">DinDin</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Streak Badge */}
          {isLoading ? (
            <Skeleton className="h-8 w-16 rounded-full" />
          ) : (
            streak &&
            streak.currentStreak > 0 && (
              <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-3 py-1.5 ring-1 ring-orange-500/20">
                <span className="text-sm">🔥</span>
                <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                  {streak.currentStreak}
                </span>
              </div>
            )
          )}

          <div className="h-6 w-px bg-border" />

          <ThemeToggle />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
