"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type {
  Debt,
  CreateDebtDTO,
  UpdateDebtDTO,
  PayDebtDTO,
  DebtPayoffPlan,
} from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getDebts(): Promise<ActionResult<Debt[]>> {
  try {
    const debts = await serverApi.get<Debt[]>("/debts");
    return { success: true, data: debts };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar dívidas" };
  }
}

export async function getPayoffPlan(): Promise<
  ActionResult<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan }>
> {
  try {
    const plan = await serverApi.get<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan }>(
      "/debts/payoff-plan"
    );
    return { success: true, data: plan };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar plano de quitação" };
  }
}

export async function createDebt(input: CreateDebtDTO): Promise<ActionResult<Debt>> {
  try {
    const debt = await serverApi.post<Debt>("/debts", input);
    revalidatePath("/debts");
    return { success: true, data: debt };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao criar dívida" };
  }
}

export async function updateDebt(id: string, input: UpdateDebtDTO): Promise<ActionResult<Debt>> {
  try {
    const debt = await serverApi.put<Debt>(`/debts/${id}`, input);
    revalidatePath("/debts");
    return { success: true, data: debt };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao atualizar dívida" };
  }
}

export async function deleteDebt(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/debts/${id}`);
    revalidatePath("/debts");
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao deletar dívida" };
  }
}

export async function payDebt(id: string, input: PayDebtDTO): Promise<ActionResult<Debt>> {
  try {
    const debt = await serverApi.post<Debt>(`/debts/${id}/pay`, input);
    revalidatePath("/debts");
    return { success: true, data: debt };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao registrar pagamento" };
  }
}
