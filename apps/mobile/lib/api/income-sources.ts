import { apiClient } from '../utils/api-client';
import type {
  IncomeSource,
  IncomeSummary,
  CreateIncomeSourceDTO,
  UpdateIncomeSourceDTO,
} from '@dindin/shared';

export async function getIncomeSources(): Promise<IncomeSource[]> {
  const res = await apiClient.get<IncomeSource[]>('/income-sources');
  return res.data;
}

export async function getIncomeSummary(): Promise<IncomeSummary> {
  const res = await apiClient.get<IncomeSummary>('/income-sources/summary');
  return res.data;
}

export async function createIncomeSource(dto: CreateIncomeSourceDTO): Promise<IncomeSource> {
  const res = await apiClient.post<IncomeSource>('/income-sources', dto);
  return res.data;
}

export async function updateIncomeSource(id: string, dto: UpdateIncomeSourceDTO): Promise<IncomeSource> {
  const res = await apiClient.put<IncomeSource>(`/income-sources/${id}`, dto);
  return res.data;
}

export async function deleteIncomeSource(id: string): Promise<void> {
  await apiClient.delete(`/income-sources/${id}`);
}
