"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  Transaction,
  CreateTransactionDTO,
  TransactionType,
  PaginatedResponse,
} from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

type UpdateTransactionInput = Partial<CreateTransactionDTO>;

type GetTransactionsParams = {
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  categoryId?: string;
  page?: number;
  limit?: number;
};

export async function getTransactions(
  params: GetTransactionsParams = {}
): Promise<ActionResult<PaginatedResponse<Transaction>>> {
  try {
    const searchParams = new URLSearchParams();
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.type) searchParams.set("type", params.type);
    if (params.categoryId) searchParams.set("categoryId", params.categoryId);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();
    const endpoint = query ? `/transactions?${query}` : "/transactions";
    const data = await serverApi.get<PaginatedResponse<Transaction>>(endpoint);
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar transacoes" };
  }
}

export async function createTransaction(
  input: CreateTransactionDTO
): Promise<ActionResult<Transaction>> {
  try {
    const transaction = await serverApi.post<Transaction>("/transactions", input);

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/summary");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao criar transacao" };
  }
}

export async function updateTransaction(
  id: string,
  input: UpdateTransactionInput
): Promise<ActionResult<Transaction>> {
  try {
    const transaction = await serverApi.put<Transaction>(`/transactions/${id}`, input);

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/summary");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao atualizar transacao" };
  }
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/transactions/${id}`);

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/summary");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao deletar transacao" };
  }
}
