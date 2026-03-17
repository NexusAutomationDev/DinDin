"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type { FinancialHealthScore, NetWorth } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getFinancialHealthScore(): Promise<ActionResult<FinancialHealthScore>> {
  try {
    const data = await serverApi.get<FinancialHealthScore>("/financial-health/score");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar score de saúde financeira" };
  }
}

export async function getNetWorth(): Promise<ActionResult<NetWorth>> {
  try {
    const data = await serverApi.get<NetWorth>("/financial-health/net-worth");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar patrimônio líquido" };
  }
}
