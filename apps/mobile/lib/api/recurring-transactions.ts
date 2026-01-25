import { apiClient } from '../utils/api-client';
import type { RecurringTransaction, TransactionType, ApiResponse } from '@dindin/shared';

export interface CreateRecurringTransactionData {
  type: TransactionType;
  amount: number;
  categoryId: string;
  description: string;
  dayOfMonth: number;
}

export interface UpdateRecurringTransactionData
  extends Partial<Omit<CreateRecurringTransactionData, 'type'>> {}

/**
 * Get all recurring transactions
 */
export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  const response = await apiClient.get<ApiResponse<RecurringTransaction[]>>(
    '/recurring-transactions'
  );
  return response.data.data!;
}

/**
 * Get recurring transaction by ID
 */
export async function getRecurringTransactionById(
  id: string
): Promise<RecurringTransaction> {
  const response = await apiClient.get<ApiResponse<RecurringTransaction>>(
    `/recurring-transactions/${id}`
  );
  return response.data.data!;
}

/**
 * Create new recurring transaction
 */
export async function createRecurringTransaction(
  data: CreateRecurringTransactionData
): Promise<RecurringTransaction> {
  const response = await apiClient.post<ApiResponse<RecurringTransaction>>(
    '/recurring-transactions',
    data
  );
  return response.data.data!;
}

/**
 * Update recurring transaction
 */
export async function updateRecurringTransaction(
  id: string,
  data: UpdateRecurringTransactionData
): Promise<RecurringTransaction> {
  const response = await apiClient.patch<ApiResponse<RecurringTransaction>>(
    `/recurring-transactions/${id}`,
    data
  );
  return response.data.data!;
}

/**
 * Pause recurring transaction
 */
export async function pauseRecurringTransaction(id: string): Promise<void> {
  await apiClient.patch(`/recurring-transactions/${id}/pause`);
}

/**
 * Resume recurring transaction
 */
export async function resumeRecurringTransaction(id: string): Promise<void> {
  await apiClient.patch(`/recurring-transactions/${id}/resume`);
}

/**
 * Delete recurring transaction
 */
export async function deleteRecurringTransaction(id: string): Promise<void> {
  await apiClient.delete(`/recurring-transactions/${id}`);
}
