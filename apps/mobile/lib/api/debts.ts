import { apiClient } from '../utils/api-client';
import type { Debt, CreateDebtDTO, UpdateDebtDTO, PayDebtDTO, DebtPayoffPlan } from '@dindin/shared';

export async function getDebts(): Promise<Debt[]> {
  const response = await apiClient.get<Debt[]>('/debts');
  return response.data;
}

export async function getDebtById(id: string): Promise<Debt> {
  const response = await apiClient.get<Debt>(`/debts/${id}`);
  return response.data;
}

export async function getPayoffPlan(): Promise<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan }> {
  const response = await apiClient.get<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan }>('/debts/payoff-plan');
  return response.data;
}

export async function createDebt(data: CreateDebtDTO): Promise<Debt> {
  const response = await apiClient.post<Debt>('/debts', data);
  return response.data;
}

export async function updateDebt(id: string, data: UpdateDebtDTO): Promise<Debt> {
  const response = await apiClient.put<Debt>(`/debts/${id}`, data);
  return response.data;
}

export async function deleteDebt(id: string): Promise<void> {
  await apiClient.delete(`/debts/${id}`);
}

export async function payDebt(id: string, data: PayDebtDTO): Promise<Debt> {
  const response = await apiClient.post<Debt>(`/debts/${id}/pay`, data);
  return response.data;
}
