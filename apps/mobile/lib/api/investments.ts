import { apiClient } from '../utils/api-client';
import type {
  Investment,
  InvestmentSummary,
  CreateInvestmentDTO,
  UpdateInvestmentDTO,
  CreateInvestmentEntryDTO,
  InvestmentEntry,
} from '@dindin/shared';

export async function getInvestments(): Promise<Investment[]> {
  const res = await apiClient.get<Investment[]>('/investments');
  return res.data;
}

export async function getInvestmentSummary(): Promise<InvestmentSummary> {
  const res = await apiClient.get<InvestmentSummary>('/investments/summary');
  return res.data;
}

export async function createInvestment(dto: CreateInvestmentDTO): Promise<Investment> {
  const res = await apiClient.post<Investment>('/investments', dto);
  return res.data;
}

export async function updateInvestment(id: string, dto: UpdateInvestmentDTO): Promise<Investment> {
  const res = await apiClient.put<Investment>(`/investments/${id}`, dto);
  return res.data;
}

export async function deleteInvestment(id: string): Promise<void> {
  await apiClient.delete(`/investments/${id}`);
}

export async function addInvestmentEntry(
  investmentId: string,
  dto: CreateInvestmentEntryDTO
): Promise<InvestmentEntry> {
  const res = await apiClient.post<InvestmentEntry>(`/investments/${investmentId}/entries`, dto);
  return res.data;
}
