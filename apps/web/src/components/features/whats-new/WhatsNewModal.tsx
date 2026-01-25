"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CURRENT_VERSION, getLatestRelease, hasNewRelease } from "@/data/releases";
import { WhatsNewCard } from "./WhatsNewCard";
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

export function WhatsNewModal() {
  const [open, setOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hasNew = useHasNewRelease();

  // Show modal with delay when there's a new version
  useEffect(() => {
    if (hasNew && !open) {
      const timer = setTimeout(() => setOpen(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [hasNew]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = () => {
    setOpen(false);
    localStorage.setItem("whats-new-seen-version", CURRENT_VERSION);
  };

  const handleViewAll = () => {
    setOpen(false);
    localStorage.setItem("whats-new-seen-version", CURRENT_VERSION);
    setSidebarOpen(true);
  };

  const latestRelease = getLatestRelease();

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">
              Novidades na v{latestRelease.version}
            </DialogTitle>
            <DialogDescription className="text-center">
              {latestRelease.title}
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-3 py-2"
            >
              {latestRelease.features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <WhatsNewCard feature={feature} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col gap-2 pt-2">
            <Button onClick={handleClose} className="w-full">
              Entendi!
            </Button>
            <Button
              variant="ghost"
              onClick={handleViewAll}
              className="w-full text-muted-foreground"
            >
              Ver todas as novidades
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </button>
        </DialogContent>
      </Dialog>

      <WhatsNewSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
    </>
  );
}
