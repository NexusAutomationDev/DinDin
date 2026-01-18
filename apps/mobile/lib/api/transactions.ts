import { apiClient } from '../utils/api-client';
import type { Transaction, TransactionType, ApiResponse } from '@dindin/shared';

export interface CreateTransactionData {
  amount: number;
  description: string;
  category: string;
  type: TransactionType;
  date?: string;
  recurring?: boolean;
  recurringDay?: number;
}

export interface UpdateTransactionData extends Partial<CreateTransactionData> {}

export interface GetTransactionsParams {
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

/**
 * Get all transactions with optional filters
 */
export async function getTransactions(params?: GetTransactionsParams): Promise<Transaction[]> {
  const response = await apiClient.get<ApiResponse<Transaction[]>>('/transactions', { params });
  return response.data.data!;
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(id: string): Promise<Transaction> {
  const response = await apiClient.get<ApiResponse<Transaction>>(`/transactions/${id}`);
  return response.data.data!;
}

/**
 * Create new transaction
 */
export async function createTransaction(data: CreateTransactionData): Promise<Transaction> {
  const response = await apiClient.post<ApiResponse<Transaction>>('/transactions', data);
  return response.data.data!;
}

/**
 * Update transaction
 */
export async function updateTransaction(id: string, data: UpdateTransactionData): Promise<Transaction> {
  const response = await apiClient.patch<ApiResponse<Transaction>>(`/transactions/${id}`, data);
  return response.data.data!;
}

/**
 * Delete transaction
 */
export async function deleteTransaction(id: string): Promise<void> {
  await apiClient.delete(`/transactions/${id}`);
}

/**
 * Get today's transactions
 */
export async function getTodayTransactions(): Promise<Transaction[]> {
  const today = new Date().toISOString().split('T')[0];
  return getTransactions({
    startDate: today,
    endDate: today,
  });
}

/**
 * Get recent transactions (last 5)
 */
export async function getRecentTransactions(limit: number = 5): Promise<Transaction[]> {
  return getTransactions({ limit });
}
