"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  IncomeSource,
  IncomeSummary,
  CreateIncomeSourceDTO,
  UpdateIncomeSourceDTO,
} from "@dindin/shared";

type ActionResult<T = void> = { success: boolean; data?: T; error?: string };

export async function getIncomeSources(): Promise<ActionResult<IncomeSource[]>> {
  try {
    const data = await serverApi.get<IncomeSource[]>("/income-sources");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar fontes de renda" };
  }
}

export async function getIncomeSummary(): Promise<ActionResult<IncomeSummary>> {
  try {
    const data = await serverApi.get<IncomeSummary>("/income-sources/summary");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar resumo de renda" };
  }
}

export async function createIncomeSource(
  input: CreateIncomeSourceDTO
): Promise<ActionResult<IncomeSource>> {
  try {
    const data = await serverApi.post<IncomeSource>("/income-sources", input);
    revalidatePath("/income");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao criar fonte de renda" };
  }
}

export async function updateIncomeSource(
  id: string,
  input: UpdateIncomeSourceDTO
): Promise<ActionResult<IncomeSource>> {
  try {
    const data = await serverApi.put<IncomeSource>(`/income-sources/${id}`, input);
    revalidatePath("/income");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao atualizar fonte de renda" };
  }
}

export async function deleteIncomeSource(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/income-sources/${id}`);
    revalidatePath("/income");
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao deletar fonte de renda" };
  }
}
