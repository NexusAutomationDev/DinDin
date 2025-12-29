"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type { Goal, CreateGoalDTO } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

type UpdateGoalInput = Partial<CreateGoalDTO> & {
  currentAmount?: number;
  isCompleted?: boolean;
};

export async function getGoals(): Promise<ActionResult<Goal[]>> {
  try {
    const goals = await serverApi.get<Goal[]>("/goals");
    return { success: true, data: goals };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar metas" };
  }
}

export async function createGoal(
  input: CreateGoalDTO
): Promise<ActionResult<Goal>> {
  try {
    const goal = await serverApi.post<Goal>("/goals", input);

    revalidatePath("/goals");
    revalidatePath("/dashboard");

    return { success: true, data: goal };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao criar meta" };
  }
}

export async function updateGoal(
  id: string,
  input: UpdateGoalInput
): Promise<ActionResult<Goal>> {
  try {
    const goal = await serverApi.put<Goal>(`/goals/${id}`, input);

    revalidatePath("/goals");
    revalidatePath("/dashboard");

    return { success: true, data: goal };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao atualizar meta" };
  }
}

export async function deleteGoal(id: string): Promise<ActionResult> {
  try {
    await serverApi.delete(`/goals/${id}`);

    revalidatePath("/goals");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao deletar meta" };
  }
}
