"use client";

import {
  saveTransactions,
  getOfflineTransactions,
  addOfflineTransaction,
  removeOfflineTransaction,
  addPendingAction,
} from "./db";
import { getTransactions, createTransaction, deleteTransaction } from "@/app/actions/transactions";
import type { Transaction, CreateTransactionDTO, TransactionType } from "@dindin/shared";

type GetTransactionsParams = {
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  categoryId?: string;
  page?: number;
  limit?: number;
};

// Generate a temporary ID for offline transactions
function generateTempId(): string {
  return `offline_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

// Fetch transactions with offline fallback
export async function fetchTransactionsWithOffline(
  params: GetTransactionsParams = {}
): Promise<{ data: Transaction[]; isOffline: boolean }> {
  // Try to fetch from server first
  if (navigator.onLine) {
    try {
      const result = await getTransactions(params);
      if (result.success && result.data) {
        // Cache the data locally
        await saveTransactions(result.data.data);
        return { data: result.data.data, isOffline: false };
      }
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    }
  }

  // Fallback to offline cache
  const cached = await getOfflineTransactions();

  // Apply filters locally if needed
  let filtered = cached;
  if (params.type) {
    filtered = filtered.filter((t) => t.type === params.type);
  }
  if (params.categoryId) {
    filtered = filtered.filter((t) => t.categoryId === params.categoryId);
  }
  if (params.startDate) {
    filtered = filtered.filter((t) => t.date >= params.startDate!);
  }
  if (params.endDate) {
    filtered = filtered.filter((t) => t.date <= params.endDate!);
  }

  // Sort by date descending
  filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { data: filtered, isOffline: true };
}

// Create transaction with offline support
export async function createTransactionWithOffline(
  input: CreateTransactionDTO
): Promise<{ success: boolean; data?: Transaction; isOffline: boolean; error?: string }> {
  const tempId = generateTempId();
  const now = new Date().toISOString();

  // Create a temporary transaction object
  const tempTransaction: Transaction = {
    id: tempId,
    type: input.type,
    amount: input.amount,
    categoryId: input.categoryId,
    description: input.description || "",
    date: input.date || now.split("T")[0],
    createdAt: new Date(now),
    category: undefined as unknown as Transaction["category"], // Will be filled later
  };

  // If online, try to create on server
  if (navigator.onLine) {
    try {
      const result = await createTransaction(input);
      if (result.success && result.data) {
        // Save to local cache
        await addOfflineTransaction(result.data);
        return { success: true, data: result.data, isOffline: false };
      }
      return { success: false, error: result.error, isOffline: false };
    } catch (error) {
      console.error("Failed to create transaction:", error);
      // Fall through to offline mode
    }
  }

  // Save locally and queue for sync
  await addOfflineTransaction({ ...tempTransaction, _offline: true });
  await addPendingAction({
    type: "create_transaction",
    payload: { ...input, id: tempId },
  });

  return { success: true, data: tempTransaction, isOffline: true };
}

// Delete transaction with offline support
export async function deleteTransactionWithOffline(
  id: string
): Promise<{ success: boolean; isOffline: boolean; error?: string }> {
  // Remove from local cache immediately
  await removeOfflineTransaction(id);

  // If it's an offline transaction (not synced yet), just remove the pending action
  if (id.startsWith("offline_")) {
    return { success: true, isOffline: true };
  }

  // If online, try to delete on server
  if (navigator.onLine) {
    try {
      const result = await deleteTransaction(id);
      if (result.success) {
        return { success: true, isOffline: false };
      }
      return { success: false, error: result.error, isOffline: false };
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      // Fall through to offline mode
    }
  }

  // Queue for sync when back online
  await addPendingAction({
    type: "delete_transaction",
    payload: { id },
  });

  return { success: true, isOffline: true };
}
