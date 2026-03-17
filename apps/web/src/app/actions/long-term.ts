"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  LongTermPlan,
  UpsertLongTermPlanDTO,
  RetirementSimulation,
  FinancialIndependenceSimulation,
  CompoundInterestProjection,
  CompoundInterestDTO,
} from "@dindin/shared";

type ActionResult<T = void> = { success: boolean; data?: T; error?: string };

export async function getLongTermPlan(): Promise<ActionResult<LongTermPlan>> {
  try {
    const data = await serverApi.get<LongTermPlan>("/long-term/plan");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar plano" };
  }
}

export async function upsertLongTermPlan(
  input: UpsertLongTermPlanDTO
): Promise<ActionResult<LongTermPlan>> {
  try {
    const data = await serverApi.put<LongTermPlan>("/long-term/plan", input);
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao salvar plano" };
  }
}

export async function getRetirementSimulation(): Promise<ActionResult<RetirementSimulation>> {
  try {
    const data = await serverApi.get<RetirementSimulation>("/long-term/retirement");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao calcular simulação" };
  }
}

export async function getFISimulation(): Promise<
  ActionResult<FinancialIndependenceSimulation>
> {
  try {
    const data = await serverApi.get<FinancialIndependenceSimulation>(
      "/long-term/financial-independence"
    );
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao calcular IF" };
  }
}

export async function calcCompoundInterest(
  input: CompoundInterestDTO
): Promise<ActionResult<CompoundInterestProjection>> {
  try {
    const data = await serverApi.post<CompoundInterestProjection>(
      "/long-term/compound-interest",
      input
    );
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao calcular" };
  }
}
