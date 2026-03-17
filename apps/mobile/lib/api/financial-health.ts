import { apiClient } from '../utils/api-client';
import type { FinancialHealthScore, NetWorth } from '@dindin/shared';

export async function getFinancialHealthScore(): Promise<FinancialHealthScore> {
  const res = await apiClient.get<FinancialHealthScore>('/financial-health/score');
  return res.data;
}

export async function getNetWorth(): Promise<NetWorth> {
  const res = await apiClient.get<NetWorth>('/financial-health/net-worth');
  return res.data;
}
