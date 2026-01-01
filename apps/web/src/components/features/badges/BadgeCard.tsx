"use client";

import { cn } from "@/lib/utils";
import type { BadgeWithStatus } from "@dindin/shared";

interface BadgeCardProps {
  badge: BadgeWithStatus;
}

export function BadgeCard({ badge }: BadgeCardProps) {
  const formattedDate = badge.unlockedAt
    ? new Date(badge.unlockedAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center rounded-xl border p-4 transition-all",
        badge.unlocked
          ? "bg-card shadow-sm hover:shadow-md"
          : "bg-muted/50 opacity-60"
      )}
    >
      {/* Emoji */}
      <div
        className={cn(
          "flex h-16 w-16 items-center justify-center rounded-full text-3xl",
          badge.unlocked ? "bg-primary/10" : "bg-muted grayscale"
        )}
      >
        {badge.emoji}
      </div>

      {/* Name */}
      <h3
        className={cn(
          "mt-3 text-center font-semibold",
          !badge.unlocked && "text-muted-foreground"
        )}
      >
        {badge.name}
      </h3>

      {/* Description */}
      <p className="mt-1 text-center text-xs text-muted-foreground">
        {badge.description}
      </p>

      {/* Unlock date or lock icon */}
      <div className="mt-3 text-xs text-muted-foreground">
        {badge.unlocked ? (
          <span className="text-green-500">{formattedDate}</span>
        ) : (
          <span className="flex items-center gap-1">
            <span>🔒</span> Bloqueado
          </span>
        )}
      </div>

      {/* Unlocked indicator */}
      {badge.unlocked && (
        <div className="absolute -right-1 -top-1 rounded-full bg-green-500 p-1">
          <svg
            className="h-3 w-3 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
