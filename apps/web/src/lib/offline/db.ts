import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Transaction, Category, Goal } from "@dindin/shared";

// Pending action for offline sync
export interface PendingAction {
  id: string;
  type: "create_transaction" | "update_transaction" | "delete_transaction" | "create_goal" | "update_goal" | "delete_goal";
  payload: Record<string, unknown>;
  createdAt: Date;
  retries: number;
}

// Database schema
interface DinDinDB extends DBSchema {
  transactions: {
    key: string;
    value: Transaction & { _offline?: boolean };
    indexes: { "by-date": string; "by-type": string };
  };
  categories: {
    key: string;
    value: Category;
    indexes: { "by-type": string };
  };
  goals: {
    key: string;
    value: Goal & { _offline?: boolean };
  };
  pendingActions: {
    key: string;
    value: PendingAction;
    indexes: { "by-date": Date };
  };
  metadata: {
    key: string;
    value: { key: string; value: unknown; updatedAt: Date };
  };
}

const DB_NAME = "dindin-offline";
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<DinDinDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<DinDinDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<DinDinDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Transactions store
      if (!db.objectStoreNames.contains("transactions")) {
        const txStore = db.createObjectStore("transactions", { keyPath: "id" });
        txStore.createIndex("by-date", "date");
        txStore.createIndex("by-type", "type");
      }

      // Categories store
      if (!db.objectStoreNames.contains("categories")) {
        const catStore = db.createObjectStore("categories", { keyPath: "id" });
        catStore.createIndex("by-type", "type");
      }

      // Goals store
      if (!db.objectStoreNames.contains("goals")) {
        db.createObjectStore("goals", { keyPath: "id" });
      }

      // Pending actions store (for offline sync)
      if (!db.objectStoreNames.contains("pendingActions")) {
        const pendingStore = db.createObjectStore("pendingActions", { keyPath: "id" });
        pendingStore.createIndex("by-date", "createdAt");
      }

      // Metadata store (last sync, user info, etc)
      if (!db.objectStoreNames.contains("metadata")) {
        db.createObjectStore("metadata", { keyPath: "key" });
      }
    },
  });

  return dbInstance;
}

// ==================
// Transactions
// ==================

export async function saveTransactions(transactions: Transaction[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("transactions", "readwrite");
  await Promise.all([
    ...transactions.map((t) => tx.store.put(t)),
    tx.done,
  ]);
}

export async function getOfflineTransactions(): Promise<Transaction[]> {
  const db = await getDB();
  return db.getAll("transactions");
}

export async function addOfflineTransaction(transaction: Transaction & { _offline?: boolean }): Promise<void> {
  const db = await getDB();
  await db.put("transactions", { ...transaction, _offline: true });
}

export async function removeOfflineTransaction(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("transactions", id);
}

export async function clearTransactions(): Promise<void> {
  const db = await getDB();
  await db.clear("transactions");
}

// ==================
// Categories
// ==================

export async function saveCategories(categories: Category[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("categories", "readwrite");
  await Promise.all([
    ...categories.map((c) => tx.store.put(c)),
    tx.done,
  ]);
}

export async function getOfflineCategories(): Promise<Category[]> {
  const db = await getDB();
  return db.getAll("categories");
}

// ==================
// Goals
// ==================

export async function saveGoals(goals: Goal[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("goals", "readwrite");
  await Promise.all([
    ...goals.map((g) => tx.store.put(g)),
    tx.done,
  ]);
}

export async function getOfflineGoals(): Promise<Goal[]> {
  const db = await getDB();
  return db.getAll("goals");
}

export async function addOfflineGoal(goal: Goal & { _offline?: boolean }): Promise<void> {
  const db = await getDB();
  await db.put("goals", { ...goal, _offline: true });
}

// ==================
// Pending Actions (Sync Queue)
// ==================

export async function addPendingAction(action: Omit<PendingAction, "id" | "createdAt" | "retries">): Promise<string> {
  const db = await getDB();
  const id = `pending_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  await db.put("pendingActions", {
    ...action,
    id,
    createdAt: new Date(),
    retries: 0,
  });
  return id;
}

export async function getPendingActions(): Promise<PendingAction[]> {
  const db = await getDB();
  return db.getAll("pendingActions");
}

export async function removePendingAction(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("pendingActions", id);
}

export async function incrementRetry(id: string): Promise<void> {
  const db = await getDB();
  const action = await db.get("pendingActions", id);
  if (action) {
    await db.put("pendingActions", { ...action, retries: action.retries + 1 });
  }
}

export async function clearPendingActions(): Promise<void> {
  const db = await getDB();
  await db.clear("pendingActions");
}

// ==================
// Metadata
// ==================

export async function setMetadata(key: string, value: unknown): Promise<void> {
  const db = await getDB();
  await db.put("metadata", { key, value, updatedAt: new Date() });
}

export async function getMetadata<T>(key: string): Promise<T | undefined> {
  const db = await getDB();
  const result = await db.get("metadata", key);
  return result?.value as T | undefined;
}
