"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { useOnlineStatus, usePendingSync, syncPendingActions } from "@/lib/offline";
import { toast } from "sonner";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { pendingCount, loadPending } = usePendingSync();
  const [isSyncing, setIsSyncing] = useState(false);
  const [showOnlineToast, setShowOnlineToast] = useState(false);

  // Show toast when coming back online
  useEffect(() => {
    if (isOnline && showOnlineToast && pendingCount > 0) {
      handleSync();
    }
    setShowOnlineToast(!isOnline);
  }, [isOnline]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSync = async () => {
    if (isSyncing || !isOnline) return;

    setIsSyncing(true);
    try {
      const result = await syncPendingActions();
      await loadPending();

      if (result.synced > 0) {
        toast.success(`${result.synced} item(s) sincronizado(s)!`);
      }
      if (result.failed > 0) {
        toast.error(`${result.failed} item(s) falharam ao sincronizar`);
      }
    } catch (error) {
      console.error("Sync failed:", error);
      toast.error("Erro ao sincronizar");
    } finally {
      setIsSyncing(false);
    }
  };

  // Don't render anything if online and no pending items
  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-auto z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg transition-all ${
        isOnline
          ? "bg-yellow-500/90 text-yellow-950"
          : "bg-zinc-800 text-zinc-100"
      }`}
    >
      {isOnline ? (
        <>
          <RefreshCw className={`h-5 w-5 ${isSyncing ? "animate-spin" : ""}`} />
          <span className="text-sm font-medium">
            {pendingCount} pendente(s)
          </span>
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="ml-2 rounded bg-yellow-600 px-3 py-1 text-xs font-medium hover:bg-yellow-700 disabled:opacity-50"
          >
            {isSyncing ? "Sincronizando..." : "Sincronizar"}
          </button>
        </>
      ) : (
        <>
          <WifiOff className="h-5 w-5" />
          <span className="text-sm font-medium">
            Modo offline
            {pendingCount > 0 && ` (${pendingCount} pendente${pendingCount > 1 ? "s" : ""})`}
          </span>
        </>
      )}
    </div>
  );
}

// Small badge version for header
export function OfflineBadge() {
  const isOnline = useOnlineStatus();
  const { pendingCount } = usePendingSync();

  if (isOnline && pendingCount === 0) {
    return (
      <div className="flex items-center gap-1 text-green-500" title="Online">
        <Wifi className="h-4 w-4" />
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="flex items-center gap-1 text-yellow-500" title="Offline">
        <WifiOff className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 text-yellow-500" title={`${pendingCount} pendente(s)`}>
      <RefreshCw className="h-4 w-4" />
      <span className="text-xs">{pendingCount}</span>
    </div>
  );
}
