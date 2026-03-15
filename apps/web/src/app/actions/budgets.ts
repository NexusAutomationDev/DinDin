"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type { Budget, BudgetSummaryItem, UpsertBudgetDTO } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getBudgets(): Promise<ActionResult<Budget[]>> {
  try {
    const budgets = await serverApi.get<Budget[]>("/budgets");
    return { success: true, data: budgets };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar orçamentos" };
  }
}

export async function getBudgetSummary(month?: string): Promise<ActionResult<BudgetSummaryItem[]>> {
  try {
    const query = month ? `?month=${month}` : "";
    const summary = await serverApi.get<BudgetSummaryItem[]>(`/budgets/summary${query}`);
    return { success: true, data: summary };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar resumo de orçamentos" };
  }
}

export async function upsertBudget(input: UpsertBudgetDTO): Promise<ActionResult<Budget>> {
  try {
    const budget = await serverApi.post<Budget>("/budgets", input);
    revalidatePath("/budget");
    return { success: true, data: budget };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao salvar orçamento" };
  }
}

export async function deleteBudget(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/budgets/${id}`);
    revalidatePath("/budget");
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao deletar orçamento" };
  }
}
