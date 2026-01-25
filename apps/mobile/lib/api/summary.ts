import { apiClient } from '../utils/api-client';
import type { ApiResponse, MonthlySummary, DailySummary } from '@dindin/shared';

/**
 * Get monthly summary
 */
export async function getMonthlySummary(year: number, month: number): Promise<MonthlySummary> {
  const response = await apiClient.get<ApiResponse<MonthlySummary>>('/summary/monthly', {
    params: { year, month },
  });
  return response.data.data!;
}

/**
 * Get current month summary
 */
export async function getCurrentMonthSummary(): Promise<MonthlySummary> {
  const now = new Date();
  return getMonthlySummary(now.getFullYear(), now.getMonth() + 1);
}

/**
 * Get daily summary
 */
export async function getDailySummary(date: string): Promise<DailySummary> {
  const response = await apiClient.get<ApiResponse<DailySummary>>('/summary/daily', {
    params: { date },
  });
  return response.data.data!;
}

/**
 * Get today's summary
 */
export async function getTodaySummary(): Promise<DailySummary> {
  const today = new Date().toISOString().split('T')[0];
  return getDailySummary(today);
}

/**
 * Get current balance
 */
export async function getBalance(): Promise<number> {
  const summary = await getCurrentMonthSummary();
  return summary.balance;
}
