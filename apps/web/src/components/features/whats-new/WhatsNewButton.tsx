"use client";

import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CURRENT_VERSION, hasNewRelease } from "@/data/releases";
import { WhatsNewSidebar } from "./WhatsNewSidebar";

export function WhatsNewButton() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const lastSeen = localStorage.getItem("whats-new-seen-version");
    setShowBadge(hasNewRelease(lastSeen));
  }, []);

  const handleOpenSidebar = () => {
    setSidebarOpen(true);
    // Mark as seen when opening sidebar
    localStorage.setItem("whats-new-seen-version", CURRENT_VERSION);
    setShowBadge(false);
  };

  if (!mounted) return null;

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
