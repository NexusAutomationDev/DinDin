"use client";

import { useState, useEffect } from "react";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { useOfflineContext } from "@/contexts/OfflineContext";

export function OfflineIndicator() {
  const { isOnline, pendingCount, isSyncing, triggerSync } = useOfflineContext();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Necessário para evitar hydration mismatch
    setMounted(true);
  }, []);

  // Don't render anything until mounted (prevents hydration mismatch)
  if (!mounted) {
    return null;
  }

  // Don't render anything if online and no pending items
  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-auto z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg transition-all ${
        isOnline
          ? "bg-yellow-500/90 text-yellow-950 dark:bg-yellow-600/90 dark:text-yellow-50"
          : "bg-zinc-800 text-zinc-100 dark:bg-zinc-900"
      }`}
    >
      {isOnline ? (
        <>
          <RefreshCw className={`h-5 w-5 ${isSyncing ? "animate-spin" : ""}`} />
          <span className="text-sm font-medium">
            {pendingCount} pendente{pendingCount > 1 ? "s" : ""}
          </span>
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className="ml-2 rounded bg-yellow-600 px-3 py-1 text-xs font-medium hover:bg-yellow-700 disabled:opacity-50 dark:bg-yellow-700 dark:hover:bg-yellow-800"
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
  const { isOnline, pendingCount } = useOfflineContext();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Necessário para evitar hydration mismatch
    setMounted(true);
  }, []);

  // Don't render anything until mounted (prevents hydration mismatch)
  if (!mounted) {
    return null;
  }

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
    <div className="flex items-center gap-1 text-yellow-500" title={`${pendingCount} pendente${pendingCount > 1 ? "s" : ""}`}>
      <RefreshCw className="h-4 w-4" />
      <span className="text-xs">{pendingCount}</span>
    </div>
  );
}
