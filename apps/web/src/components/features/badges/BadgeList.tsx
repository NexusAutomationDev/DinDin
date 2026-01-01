"use client";

import { BadgeCard } from "./BadgeCard";
import type { BadgeWithStatus } from "@dindin/shared";

interface BadgeListProps {
  badges: BadgeWithStatus[];
}

export function BadgeList({ badges }: BadgeListProps) {
  const unlockedBadges = badges.filter((b) => b.unlocked);
  const lockedBadges = badges.filter((b) => !b.unlocked);

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">
          {unlockedBadges.length}
        </span>
        <span>de</span>
        <span className="font-semibold text-foreground">{badges.length}</span>
        <span>conquistas desbloqueadas</span>
      </div>

      {/* Progress bar */}
      <div className="mx-auto max-w-xs">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all"
            style={{
              width: `${(unlockedBadges.length / badges.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Unlocked badges */}
      {unlockedBadges.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">Conquistadas</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {unlockedBadges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </div>
      )}

      {/* Locked badges */}
      {lockedBadges.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">A conquistar</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {lockedBadges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
