"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import {
  useOnlineStatus,
  usePendingSync,
  syncPendingActions,
  setupOnlineSync,
} from "@/lib/offline";
import { logger } from "@/lib/logger";

interface OfflineContextValue {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  lastSyncTime: Date | null;
  triggerSync: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextValue | undefined>(undefined);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const isOnline = useOnlineStatus();
  const { pendingCount, loadPending } = usePendingSync();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [wasOffline, setWasOffline] = useState(!isOnline);

  const triggerSync = useCallback(async () => {
    if (!isOnline || isSyncing || pendingCount === 0) return;

    setIsSyncing(true);
    try {
      const result = await syncPendingActions();

      if (result.synced > 0) {
        toast.success(`${result.synced} ${result.synced === 1 ? 'alteração sincronizada' : 'alterações sincronizadas'}!`);
        setLastSyncTime(new Date());
      }

      if (result.failed > 0) {
        toast.error(`Falha ao sincronizar ${result.failed} ${result.failed === 1 ? 'item' : 'itens'}`);
      }

      await loadPending();
    } catch (error) {
      logger.error("Sync failed:", error);
      toast.error("Erro ao sincronizar dados");
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, pendingCount, loadPending]);

  // Setup automatic sync when coming back online
  useEffect(() => {
    const cleanup = setupOnlineSync(async (result) => {
      if (result.synced > 0) {
        toast.success(`Voltou online! ${result.synced} ${result.synced === 1 ? 'alteração sincronizada' : 'alterações sincronizadas'}`);
        setLastSyncTime(new Date());
        await loadPending();
      }
    });

    return cleanup;
  }, [loadPending]);

  // Show feedback when going offline/online
  useEffect(() => {
    if (!isOnline && !wasOffline) {
      toast.warning("Sem conexão. Suas alterações serão salvas localmente.", {
        duration: 5000,
      });
      setWasOffline(true);
    } else if (isOnline && wasOffline) {
      setWasOffline(false);
      // Trigger sync when coming back online
      if (pendingCount > 0) {
        triggerSync();
      }
    }
  }, [isOnline, wasOffline, pendingCount, triggerSync]);

  const value: OfflineContextValue = {
    isOnline,
    pendingCount,
    isSyncing,
    lastSyncTime,
    triggerSync,
  };

  return <OfflineContext.Provider value={value}>{children}</OfflineContext.Provider>;
}

export function useOfflineContext() {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error("useOfflineContext must be used within OfflineProvider");
  }
  return context;
}
