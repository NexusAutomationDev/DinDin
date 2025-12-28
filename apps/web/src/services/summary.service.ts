import { api } from "./api";
import type { DailySummary, MonthlySummary } from "@dindin/shared";

export const summaryService = {
  async getDaily(date?: string): Promise<DailySummary> {
    const query = date ? `?date=${date}` : "";
    return api.get<DailySummary>(`/summary/daily${query}`);
  },

  async getMonthly(month?: string): Promise<MonthlySummary> {
    const query = month ? `?month=${month}` : "";
    return api.get<MonthlySummary>(`/summary/monthly${query}`);
  },

  async getBalance(): Promise<{ balance: number }> {
    return api.get<{ balance: number }>("/summary/balance");
  },
};
