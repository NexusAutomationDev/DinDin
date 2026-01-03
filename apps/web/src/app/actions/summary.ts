"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type { DailySummary, MonthlySummary, BalanceInfo, ExpensiveDayAnalysis } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getDailySummary(
  date?: string
): Promise<ActionResult<DailySummary>> {
  try {
    const endpoint = date ? `/summary/daily?date=${date}` : "/summary/daily";
    const summary = await serverApi.get<DailySummary>(endpoint);
    return { success: true, data: summary };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar resumo diario" };
  }
}

export async function getMonthlySummary(
  month?: string
): Promise<ActionResult<MonthlySummary>> {
  try {
    const endpoint = month ? `/summary/monthly?month=${month}` : "/summary/monthly";
    const summary = await serverApi.get<MonthlySummary>(endpoint);
    return { success: true, data: summary };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar resumo mensal" };
  }
}

export async function getBalance(): Promise<ActionResult<BalanceInfo>> {
  try {
    const balance = await serverApi.get<BalanceInfo>("/summary/balance");
    return { success: true, data: balance };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar saldo" };
  }
}

export async function getExpensiveDayAnalysis(
  month?: string
): Promise<ActionResult<ExpensiveDayAnalysis>> {
  try {
    const endpoint = month ? `/summary/expensive-day?month=${month}` : "/summary/expensive-day";
    const analysis = await serverApi.get<ExpensiveDayAnalysis>(endpoint);
    return { success: true, data: analysis };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar analise de dias" };
  }
}
