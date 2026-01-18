import { apiClient } from '../utils/api-client';
import type { ApiResponse } from '@dindin/shared';

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  emoji: string;
  createdAt: Date;
}

export interface BadgeWithStatus extends Badge {
  unlocked: boolean;
  unlockedAt?: Date;
}

/**
 * Get all badges with unlock status for current user
 */
export async function getMyBadges(): Promise<BadgeWithStatus[]> {
  const response = await apiClient.get<ApiResponse<BadgeWithStatus[]>>('/badges/my');
  return response.data.data!;
}

/**
 * Trigger badge unlock check for current user
 */
export async function checkBadges(): Promise<void> {
  await apiClient.post('/badges/check');
}
