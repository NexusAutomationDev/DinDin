"use client";

import { useState, useEffect } from "react";
import { getStreak } from "@/app/actions/user";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "./ThemeToggle";
import { ProfileDropdown } from "./ProfileDropdown";
import { WhatsNewButton } from "../features/whats-new";
import type { UserStreak } from "@dindin/shared";

export function Header() {
  const [streak, setStreak] = useState<UserStreak | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getStreak().then((result) => {
      if (result.success && result.data) {
        setStreak(result.data);
      }
      setIsLoading(false);
    });
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-4 md:h-16 md:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20 md:h-9 md:w-9 md:rounded-xl">
            <span className="text-base md:text-lg">💰</span>
          </div>
          <span className="text-base font-semibold tracking-tight md:text-lg">DinDin</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Streak Badge */}
          {isLoading ? (
            <Skeleton className="hidden h-8 w-16 rounded-full sm:block" />
          ) : (
            streak &&
            streak.currentStreak > 0 && (
              <div className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-2.5 py-1 ring-1 ring-orange-500/20 sm:flex md:px-3 md:py-1.5">
                <span className="text-xs md:text-sm">🔥</span>
                <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 md:text-sm">
                  {streak.currentStreak}
                </span>
              </div>
            )
          )}

          <WhatsNewButton />

          <div className="hidden h-6 w-px bg-border sm:block" />

          <ThemeToggle />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
