import { apiClient } from '../utils/api-client';
import type { Budget, BudgetSummaryItem, UpsertBudgetDTO } from '@dindin/shared';

export async function getBudgets(): Promise<Budget[]> {
  const response = await apiClient.get<Budget[]>('/budgets');
  return response.data;
}

export async function getBudgetSummary(month?: string): Promise<BudgetSummaryItem[]> {
  const query = month ? `?month=${month}` : '';
  const response = await apiClient.get<BudgetSummaryItem[]>(`/budgets/summary${query}`);
  return response.data;
}

export async function upsertBudget(data: UpsertBudgetDTO): Promise<Budget> {
  const response = await apiClient.post<Budget>('/budgets', data);
  return response.data;
}

export async function deleteBudget(id: string): Promise<void> {
  await apiClient.delete(`/budgets/${id}`);
}
