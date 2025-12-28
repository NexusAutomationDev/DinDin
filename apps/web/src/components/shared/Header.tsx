"use client";

import { useStreak } from "@/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "./ThemeToggle";
import { ProfileDropdown } from "./ProfileDropdown";

export function Header() {
  const { data: streak, isLoading } = useStreak();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💰</span>
          <span className="text-xl font-bold">DinDin</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Streak Badge */}
          {isLoading ? (
            <Skeleton className="h-7 w-14 rounded-full" />
          ) : (
            streak &&
            streak.currentStreak > 0 && (
              <div className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-1 text-sm dark:bg-orange-900/30">
                <span>🔥</span>
                <span className="font-medium text-orange-600 dark:text-orange-400">
                  {streak.currentStreak}
                </span>
              </div>
            )
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Profile Dropdown */}
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
