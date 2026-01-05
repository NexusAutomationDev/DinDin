"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  DailySummary,
  MonthlySummary,
  BalanceInfo,
  ExpensiveDayAnalysis,
  MonthlyComparison,
  SpendingTrend,
  SpendingForecast,
} from "@dindin/shared";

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
    return { success: false, error: "Erro ao buscar análise de dias" };
  }
}

export async function getMonthlyComparison(
  months?: number
): Promise<ActionResult<MonthlyComparison>> {
  try {
    const endpoint = months ? `/summary/comparison?months=${months}` : "/summary/comparison";
    const comparison = await serverApi.get<MonthlyComparison>(endpoint);
    return { success: true, data: comparison };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar comparação mensal" };
  }
}

export async function getSpendingTrend(
  days?: number
): Promise<ActionResult<SpendingTrend>> {
  try {
    const endpoint = days ? `/summary/trend?days=${days}` : "/summary/trend";
    const trend = await serverApi.get<SpendingTrend>(endpoint);
    return { success: true, data: trend };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar tendência de gastos" };
  }
}

export async function getSpendingForecast(): Promise<ActionResult<SpendingForecast>> {
  try {
    const forecast = await serverApi.get<SpendingForecast>("/summary/forecast");
    return { success: true, data: forecast };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar previsão de gastos" };
  }
}
