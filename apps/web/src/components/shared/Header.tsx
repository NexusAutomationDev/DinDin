"use client";

import { mockUser, mockStreak } from "@/lib/mock";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💰</span>
          <span className="text-xl font-bold">DinDin</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Streak Badge */}
          {mockStreak.currentStreak > 0 && (
            <div className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-1 text-sm dark:bg-orange-900/30">
              <span>🔥</span>
              <span className="font-medium text-orange-600 dark:text-orange-400">
                {mockStreak.currentStreak}
              </span>
            </div>
          )}

          {/* Avatar */}
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-lg">
            {mockUser.avatarEmoji}
          </div>
        </div>
      </div>
    </header>
  );
}
