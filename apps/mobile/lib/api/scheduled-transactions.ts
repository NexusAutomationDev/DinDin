import { apiClient } from '../utils/api-client';
import type { ScheduledTransaction, TransactionType, ApiResponse } from '@dindin/shared';

export interface CreateScheduledTransactionData {
  type: TransactionType;
  amount: number;
  categoryId: string;
  description: string;
  scheduledDate: string; // YYYY-MM-DD
}

export interface UpdateScheduledTransactionData {
  amount?: number;
  categoryId?: string;
  description?: string;
  scheduledDate?: string;
}

/**
 * Get all scheduled transactions
 */
export async function getScheduledTransactions(): Promise<ScheduledTransaction[]> {
  const response = await apiClient.get<ApiResponse<ScheduledTransaction[]>>(
    '/scheduled-transactions'
  );
  return response.data.data!;
}

/**
 * Get scheduled transaction by ID
 */
export async function getScheduledTransactionById(
  id: string
): Promise<ScheduledTransaction> {
  const response = await apiClient.get<ApiResponse<ScheduledTransaction>>(
    `/scheduled-transactions/${id}`
  );
  return response.data.data!;
}

/**
 * Create new scheduled transaction
 */
export async function createScheduledTransaction(
  data: CreateScheduledTransactionData
): Promise<ScheduledTransaction> {
  const response = await apiClient.post<ApiResponse<ScheduledTransaction>>(
    '/scheduled-transactions',
    data
  );
  return response.data.data!;
}

/**
 * Update scheduled transaction
 */
export async function updateScheduledTransaction(
  id: string,
  data: UpdateScheduledTransactionData
): Promise<ScheduledTransaction> {
  const response = await apiClient.put<ApiResponse<ScheduledTransaction>>(
    `/scheduled-transactions/${id}`,
    data
  );
  return response.data.data!;
}

/**
 * Cancel scheduled transaction
 */
export async function cancelScheduledTransaction(id: string): Promise<void> {
  await apiClient.patch(`/scheduled-transactions/${id}/cancel`);
}

/**
 * Delete scheduled transaction
 */
export async function deleteScheduledTransaction(id: string): Promise<void> {
  await apiClient.delete(`/scheduled-transactions/${id}`);
}
