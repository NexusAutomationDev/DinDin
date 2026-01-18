import { apiClient } from '../utils/api-client';
import type { User, ApiResponse } from '@dindin/shared';

export interface UpdateProfileData {
  name?: string;
  email?: string;
  avatar?: string;
}

/**
 * Get user profile
 */
export async function getUserProfile(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>('/users/profile');
  return response.data.data!;
}

/**
 * Update user profile
 */
export async function updateUserProfile(data: UpdateProfileData): Promise<User> {
  const response = await apiClient.patch<ApiResponse<User>>('/users/profile', data);
  return response.data.data!;
}

/**
 * Delete user account
 */
export async function deleteUserAccount(): Promise<void> {
  await apiClient.delete('/users/profile');
}
