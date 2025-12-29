"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  RecurringTransaction,
  CreateRecurringTransactionDTO,
  UpdateRecurringTransactionDTO,
  PaginatedResponse,
} from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getRecurringTransactions(): Promise<
  ActionResult<PaginatedResponse<RecurringTransaction>>
> {
  try {
    const data = await serverApi.get<PaginatedResponse<RecurringTransaction>>(
      "/recurring-transactions"
    );
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar transacoes fixas" };
  }
}

export async function createRecurringTransaction(
  input: CreateRecurringTransactionDTO
): Promise<ActionResult<RecurringTransaction>> {
  try {
    const transaction = await serverApi.post<RecurringTransaction>(
      "/recurring-transactions",
      input
    );

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao criar transacao fixa" };
  }
}

export async function updateRecurringTransaction(
  id: string,
  input: UpdateRecurringTransactionDTO
): Promise<ActionResult<RecurringTransaction>> {
  try {
    const transaction = await serverApi.put<RecurringTransaction>(
      `/recurring-transactions/${id}`,
      input
    );

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao atualizar transacao fixa" };
  }
}

export async function pauseRecurringTransaction(
  id: string
): Promise<ActionResult<RecurringTransaction>> {
  try {
    const transaction = await serverApi.patch<RecurringTransaction>(
      `/recurring-transactions/${id}/pause`,
      {}
    );

    revalidatePath("/transactions");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao pausar transacao fixa" };
  }
}

export async function resumeRecurringTransaction(
  id: string
): Promise<ActionResult<RecurringTransaction>> {
  try {
    const transaction = await serverApi.patch<RecurringTransaction>(
      `/recurring-transactions/${id}/resume`,
      {}
    );

    revalidatePath("/transactions");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao retomar transacao fixa" };
  }
}

export async function deleteRecurringTransaction(
  id: string
): Promise<ActionResult> {
  try {
    await serverApi.delete(`/recurring-transactions/${id}`);

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao deletar transacao fixa" };
  }
}
