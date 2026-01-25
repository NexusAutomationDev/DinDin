import { apiClient } from '../utils/api-client';
import type { Goal, ApiResponse, GoalType } from '@dindin/shared';

export interface CreateGoalData {
  title: string;
  emoji: string;
  targetAmount: number;
  percentage: number;
  deadline: string;
  type: GoalType;
  currentAmount?: number;
  category?: string;
}

export interface UpdateGoalData extends Partial<CreateGoalData> {}

/**
 * Get all goals
 */
export async function getGoals(): Promise<Goal[]> {
  const response = await apiClient.get<ApiResponse<Goal[]>>('/goals');
  return response.data.data!;
}

/**
 * Get goal by ID
 */
export async function getGoalById(id: string): Promise<Goal> {
  const response = await apiClient.get<ApiResponse<Goal>>(`/goals/${id}`);
  return response.data.data!;
}

/**
 * Create new goal
 */
export async function createGoal(data: CreateGoalData): Promise<Goal> {
  const response = await apiClient.post<ApiResponse<Goal>>('/goals', data);
  return response.data.data!;
}

/**
 * Update goal
 */
export async function updateGoal(id: string, data: UpdateGoalData): Promise<Goal> {
  const response = await apiClient.patch<ApiResponse<Goal>>(`/goals/${id}`, data);
  return response.data.data!;
}

/**
 * Delete goal
 */
export async function deleteGoal(id: string): Promise<void> {
  await apiClient.delete(`/goals/${id}`);
}

/**
 * Mark goal as completed
 */
export async function completeGoal(id: string): Promise<Goal> {
  const response = await apiClient.patch<ApiResponse<Goal>>(`/goals/${id}/complete`);
  return response.data.data!;
}

/**
 * Add amount to goal
 */
export async function addToGoal(id: string, amount: number): Promise<Goal> {
  const response = await apiClient.patch<ApiResponse<Goal>>(`/goals/${id}/add`, { amount });
  return response.data.data!;
}
