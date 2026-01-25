"use client";

import { useState, useCallback, useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CURRENT_VERSION, hasNewRelease } from "@/data/releases";
import { WhatsNewSidebar } from "./WhatsNewSidebar";

// Hook to safely access localStorage (SSR-safe)
function useHasNewRelease() {
  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener("storage", callback);
    return () => window.removeEventListener("storage", callback);
  }, []);

  const getSnapshot = useCallback(() => {
    const lastSeen = localStorage.getItem("whats-new-seen-version");
    return hasNewRelease(lastSeen);
  }, []);

  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function WhatsNewButton() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badgeDismissed, setBadgeDismissed] = useState(false);
  const hasNew = useHasNewRelease();
  const showBadge = hasNew && !badgeDismissed;

  const handleOpenSidebar = () => {
    setSidebarOpen(true);
    // Mark as seen when opening sidebar
    localStorage.setItem("whats-new-seen-version", CURRENT_VERSION);
    setBadgeDismissed(true);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleOpenSidebar}
        className="relative h-9 w-9"
        title="Novidades"
      >
        <Sparkles className="h-4 w-4" />
        {showBadge && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
          </span>
        )}
        <span className="sr-only">Ver novidades</span>
      </Button>

      <WhatsNewSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
    </>
  );
}
