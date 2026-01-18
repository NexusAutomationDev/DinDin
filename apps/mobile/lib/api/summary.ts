import { apiClient } from '../utils/api-client';
import type { ApiResponse } from '@dindin/shared';

export interface MonthlySummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryBreakdown: CategoryBreakdown[];
  comparisonWithLastMonth: {
    income: number;
    expense: number;
    balance: number;
  };
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  emoji: string;
}

export interface DailySummary {
  date: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
}

/**
 * Get monthly summary
 */
export async function getMonthlySummary(year: number, month: number): Promise<MonthlySummary> {
  const response = await apiClient.get<ApiResponse<MonthlySummary>>('/summary/monthly', {
    params: { year, month },
  });
  return response.data.data;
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
  return response.data.data;
}

/**
 * Get today's summary
 */
export async function getTodaySummary(): Promise<DailySummary> {
  const today = new Date().toISOString().split('T')[0];
  return getDailySummary(today);
}
