"use server";

import { revalidatePath } from "next/cache";
import { serverApi, ServerApiError } from "@/lib/server-api";
import type { EmergencyFundStatus } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getEmergencyFundStatus(): Promise<ActionResult<EmergencyFundStatus>> {
  try {
    const data = await serverApi.get<EmergencyFundStatus>("/emergency-fund");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar fundo de emergência" };
  }
}

export async function setupEmergencyFund(): Promise<ActionResult<{ goalId: string }>> {
  try {
    const data = await serverApi.post<{ goalId: string }>("/emergency-fund/setup", {});
    revalidatePath("/goals");
    return { success: true, data };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao configurar fundo de emergência" };
  }
}
