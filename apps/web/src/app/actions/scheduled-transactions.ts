"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  ScheduledTransaction,
  CreateScheduledTransactionDTO,
  UpdateScheduledTransactionDTO,
  PaginatedResponse,
} from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getScheduledTransactions(): Promise<
  ActionResult<PaginatedResponse<ScheduledTransaction>>
> {
  try {
    const data = await serverApi.get<PaginatedResponse<ScheduledTransaction>>(
      "/scheduled-transactions"
    );
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar transacoes agendadas" };
  }
}

export async function createScheduledTransaction(
  input: CreateScheduledTransactionDTO
): Promise<ActionResult<ScheduledTransaction>> {
  try {
    const transaction = await serverApi.post<ScheduledTransaction>(
      "/scheduled-transactions",
      input
    );

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao criar transacao agendada" };
  }
}

export async function updateScheduledTransaction(
  id: string,
  input: UpdateScheduledTransactionDTO
): Promise<ActionResult<ScheduledTransaction>> {
  try {
    const transaction = await serverApi.put<ScheduledTransaction>(
      `/scheduled-transactions/${id}`,
      input
    );

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao atualizar transacao agendada" };
  }
}

export async function cancelScheduledTransaction(
  id: string
): Promise<ActionResult<ScheduledTransaction>> {
  try {
    const transaction = await serverApi.patch<ScheduledTransaction>(
      `/scheduled-transactions/${id}/cancel`,
      {}
    );

    revalidatePath("/transactions");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao cancelar transacao agendada" };
  }
}

export async function deleteScheduledTransaction(
  id: string
): Promise<ActionResult> {
  try {
    await serverApi.delete(`/scheduled-transactions/${id}`);

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao deletar transacao agendada" };
  }
}
