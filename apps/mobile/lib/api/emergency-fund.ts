import { apiClient } from '../utils/api-client';
import type { EmergencyFundStatus } from '@dindin/shared';

export async function getEmergencyFundStatus(): Promise<EmergencyFundStatus> {
  const res = await apiClient.get<EmergencyFundStatus>('/emergency-fund');
  return res.data;
}

export async function setupEmergencyFund(): Promise<{ goalId: string }> {
  const res = await apiClient.post<{ goalId: string }>('/emergency-fund/setup', {});
  return res.data;
}
