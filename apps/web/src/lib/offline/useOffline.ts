"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getOfflineTransactions,
  saveTransactions,
  addOfflineTransaction,
  getOfflineCategories,
  saveCategories,
  getOfflineGoals,
  saveGoals,
  getPendingActions,
  addPendingAction,
  removePendingAction,
  setMetadata,
  getMetadata,
  type PendingAction,
} from "./db";
import type { Transaction, Category, Goal } from "@dindin/shared";

// Hook to track online/offline status
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => {
    // Initialize with navigator.onLine if available (client-side)
    if (typeof navigator !== "undefined") {
      return navigator.onLine;
    }
    return true;
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

// Hook for offline transactions
export function useOfflineTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isOnline = useOnlineStatus();

  const loadFromCache = useCallback(async () => {
    try {
      const cached = await getOfflineTransactions();
      setTransactions(cached);
    } catch (error) {
      console.error("Failed to load offline transactions:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cacheTransactions = useCallback(async (data: Transaction[]) => {
    await saveTransactions(data);
    setTransactions(data);
    await setMetadata("lastTransactionSync", new Date().toISOString());
  }, []);

  const addTransaction = useCallback(async (transaction: Transaction) => {
    // Add to local cache with offline flag
    await addOfflineTransaction({ ...transaction, _offline: true });
    setTransactions((prev) => [transaction, ...prev]);

    // Queue for sync if offline
    if (!navigator.onLine) {
      await addPendingAction({
        type: "create_transaction",
        payload: transaction as unknown as Record<string, unknown>,
      });
    }
  }, []);

  useEffect(() => {
    loadFromCache();
  }, [loadFromCache]);

  return {
    transactions,
    isLoading,
    isOnline,
    cacheTransactions,
    addTransaction,
    loadFromCache,
  };
}

// Hook for offline categories
export function useOfflineCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFromCache = useCallback(async () => {
    try {
      const cached = await getOfflineCategories();
      setCategories(cached);
    } catch (error) {
      console.error("Failed to load offline categories:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cacheCategories = useCallback(async (data: Category[]) => {
    await saveCategories(data);
    setCategories(data);
  }, []);

  useEffect(() => {
    loadFromCache();
  }, [loadFromCache]);

  return {
    categories,
    isLoading,
    cacheCategories,
    loadFromCache,
  };
}

// Hook for offline goals
export function useOfflineGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isOnline = useOnlineStatus();

  const loadFromCache = useCallback(async () => {
    try {
      const cached = await getOfflineGoals();
      setGoals(cached);
    } catch (error) {
      console.error("Failed to load offline goals:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cacheGoals = useCallback(async (data: Goal[]) => {
    await saveGoals(data);
    setGoals(data);
    await setMetadata("lastGoalSync", new Date().toISOString());
  }, []);

  useEffect(() => {
    loadFromCache();
  }, [loadFromCache]);

  return {
    goals,
    isLoading,
    isOnline,
    cacheGoals,
    loadFromCache,
  };
}

// Hook for pending sync actions
export function usePendingSync() {
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingActions, setPendingActions] = useState<PendingAction[]>([]);
  const isOnline = useOnlineStatus();
  const initialized = useRef(false);

  const loadPending = useCallback(async () => {
    const actions = await getPendingActions();
    setPendingActions(actions);
    setPendingCount(actions.length);
  }, []);

  const markSynced = useCallback(async (id: string) => {
    await removePendingAction(id);
    await loadPending();
  }, [loadPending]);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      loadPending(); // eslint-disable-line react-hooks/set-state-in-effect -- intentional: initial load
    }
  }, [loadPending]);

  return {
    pendingCount,
    pendingActions,
    isOnline,
    loadPending,
    markSynced,
  };
}

// Get last sync time
export async function getLastSyncTime(type: "transactions" | "goals"): Promise<Date | null> {
  const key = type === "transactions" ? "lastTransactionSync" : "lastGoalSync";
  const value = await getMetadata<string>(key);
  return value ? new Date(value) : null;
}
