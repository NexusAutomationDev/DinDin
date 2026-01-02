"use client";

import {
  getPendingActions,
  removePendingAction,
  incrementRetry,
  removeOfflineTransaction,
  type PendingAction,
} from "./db";
import { createTransaction, deleteTransaction } from "@/app/actions/transactions";
import { createGoal } from "@/app/actions/goals";
import type { CreateTransactionDTO, CreateGoalDTO } from "@dindin/shared";

const MAX_RETRIES = 3;

// Process a single pending action
async function processAction(action: PendingAction): Promise<boolean> {
  try {
    switch (action.type) {
      case "create_transaction": {
        const payload = action.payload as unknown as CreateTransactionDTO & { id: string };
        const result = await createTransaction({
          type: payload.type,
          amount: payload.amount,
          categoryId: payload.categoryId,
          description: payload.description,
          date: payload.date,
        });

        if (result.success) {
          // Remove the offline transaction (it now has a real ID from server)
          await removeOfflineTransaction(payload.id);
          return true;
        }
        return false;
      }

      case "delete_transaction": {
        const { id } = action.payload as { id: string };
        const result = await deleteTransaction(id);
        return result.success;
      }

      case "create_goal": {
        const payload = action.payload as unknown as CreateGoalDTO;
        const result = await createGoal(payload);
        return result.success;
      }

      // Add more action types as needed
      default:
        console.warn(`Unknown action type: ${action.type}`);
        return false;
    }
  } catch (error) {
    console.error(`Failed to process action ${action.id}:`, error);
    return false;
  }
}

// Sync all pending actions
export async function syncPendingActions(): Promise<{ synced: number; failed: number }> {
  if (!navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  const actions = await getPendingActions();
  let synced = 0;
  let failed = 0;

  for (const action of actions) {
    if (action.retries >= MAX_RETRIES) {
      // Too many retries, remove action
      await removePendingAction(action.id);
      failed++;
      continue;
    }

    const success = await processAction(action);

    if (success) {
      await removePendingAction(action.id);
      synced++;
    } else {
      await incrementRetry(action.id);
      failed++;
    }
  }

  return { synced, failed };
}

// Register for background sync (if supported)
export async function registerBackgroundSync(): Promise<boolean> {
  if (!("serviceWorker" in navigator) || !("SyncManager" in window)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    // @ts-expect-error - SyncManager types not fully available
    await registration.sync.register("dindin-sync");
    return true;
  } catch (error) {
    console.error("Background sync registration failed:", error);
    return false;
  }
}

// Trigger sync when coming back online
export function setupOnlineSync(onSync?: (result: { synced: number; failed: number }) => void): () => void {
  const handleOnline = async () => {
    console.log("Back online, syncing pending actions...");
    const result = await syncPendingActions();
    console.log(`Sync complete: ${result.synced} synced, ${result.failed} failed`);
    onSync?.(result);
  };

  window.addEventListener("online", handleOnline);

  return () => {
    window.removeEventListener("online", handleOnline);
  };
}
