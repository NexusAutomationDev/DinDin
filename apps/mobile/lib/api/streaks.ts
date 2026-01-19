import { apiClient } from '../utils/api-client';
import type { ApiResponse } from '@dindin/shared';

export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  isActiveToday: boolean;
}

/**
 * Get user streak data
 */
export async function getStreak(): Promise<UserStreak> {
  const response = await apiClient.get<ApiResponse<UserStreak>>('/users/me/streak');
  return response.data.data!;
}
