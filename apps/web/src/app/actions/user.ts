"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type { UserStreak } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

type UpdateUserInput = {
  name?: string;
  avatarEmoji?: string;
};

export async function updateUser(
  input: UpdateUserInput
): Promise<ActionResult> {
  try {
    await serverApi.patch("/users/me", input);

    revalidatePath("/settings");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao atualizar usuario" };
  }
}

export async function getStreak(): Promise<ActionResult<UserStreak>> {
  try {
    const streak = await serverApi.get<UserStreak>("/users/me/streak");
    return { success: true, data: streak };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar streak" };
  }
}

export async function requestAccountDeletion(): Promise<ActionResult> {
  try {
    await serverApi.post("/users/me/request-deletion", {});

    revalidatePath("/settings");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao solicitar exclusao da conta" };
  }
}

export async function cancelAccountDeletion(): Promise<ActionResult> {
  try {
    await serverApi.post("/users/me/cancel-deletion", {});

    revalidatePath("/settings");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao cancelar exclusao da conta" };
  }
}

export async function completeOnboarding(): Promise<ActionResult> {
  try {
    await serverApi.post("/users/me/complete-onboarding", {});

    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao completar onboarding" };
  }
}

export async function resetOnboarding(): Promise<ActionResult> {
  try {
    await serverApi.post("/users/me/reset-onboarding", {});

    revalidatePath("/dashboard");
    revalidatePath("/settings");

    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao resetar onboarding" };
  }
}
