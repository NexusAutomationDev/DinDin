"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  Investment,
  InvestmentSummary,
  CreateInvestmentDTO,
  UpdateInvestmentDTO,
  CreateInvestmentEntryDTO,
  InvestmentEntry,
} from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getInvestments(): Promise<ActionResult<Investment[]>> {
  try {
    const data = await serverApi.get<Investment[]>("/investments");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar investimentos" };
  }
}

export async function getInvestmentSummary(): Promise<ActionResult<InvestmentSummary>> {
  try {
    const data = await serverApi.get<InvestmentSummary>("/investments/summary");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar resumo de investimentos" };
  }
}

export async function createInvestment(
  input: CreateInvestmentDTO
): Promise<ActionResult<Investment>> {
  try {
    const data = await serverApi.post<Investment>("/investments", input);
    revalidatePath("/investments");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao criar investimento" };
  }
}

export async function updateInvestment(
  id: string,
  input: UpdateInvestmentDTO
): Promise<ActionResult<Investment>> {
  try {
    const data = await serverApi.put<Investment>(`/investments/${id}`, input);
    revalidatePath("/investments");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao atualizar investimento" };
  }
}

export async function deleteInvestment(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/investments/${id}`);
    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao deletar investimento" };
  }
}

export async function addInvestmentEntry(
  investmentId: string,
  input: CreateInvestmentEntryDTO
): Promise<ActionResult<InvestmentEntry>> {
  try {
    const data = await serverApi.post<InvestmentEntry>(
      `/investments/${investmentId}/entries`,
      input
    );
    revalidatePath("/investments");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao registrar movimentação" };
  }
}
