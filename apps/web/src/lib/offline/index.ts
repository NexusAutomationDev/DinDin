// Database operations
export {
  getDB,
  saveTransactions,
  getOfflineTransactions,
  addOfflineTransaction,
  removeOfflineTransaction,
  clearTransactions,
  saveCategories,
  getOfflineCategories,
  saveGoals,
  getOfflineGoals,
  addOfflineGoal,
  addPendingAction,
  getPendingActions,
  removePendingAction,
  clearPendingActions,
  setMetadata,
  getMetadata,
  type PendingAction,
} from "./db";

// React hooks
export {
  useOnlineStatus,
  useOfflineTransactions,
  useOfflineCategories,
  useOfflineGoals,
  usePendingSync,
  getLastSyncTime,
} from "./useOffline";

// Sync utilities
export {
  syncPendingActions,
  registerBackgroundSync,
  setupOnlineSync,
} from "./sync";

// Offline-first operations
export {
  fetchTransactionsWithOffline,
  createTransactionWithOffline,
  deleteTransactionWithOffline,
} from "./transactions-offline";

export {
  fetchGoalsWithOffline,
  createGoalWithOffline,
} from "./goals-offline";
