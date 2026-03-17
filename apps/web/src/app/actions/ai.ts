"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type { AiMessage, PaginatedResponse, SendAiMessageResponse } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getAiMessages(page = 1): Promise<ActionResult<PaginatedResponse<AiMessage>>> {
  try {
    const messages = await serverApi.get<PaginatedResponse<AiMessage>>(
      `/ai/messages?page=${page}&limit=50`
    );
    return { success: true, data: messages };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar mensagens" };
  }
}

export async function sendAiMessage(content: string, file?: File): Promise<ActionResult<SendAiMessageResponse>> {
  try {
    if (file) {
      const fd = new FormData();
      if (content) fd.append("content", content);
      fd.append("file", file, file.name);
      const result = await serverApi.postForm<SendAiMessageResponse>("/ai/messages", fd);
      return { success: true, data: result };
    }
    const result = await serverApi.post<SendAiMessageResponse>("/ai/messages", { content });
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao enviar mensagem" };
  }
}

export async function getUnreadCount(): Promise<ActionResult<{ count: number }>> {
  try {
    const result = await serverApi.get<{ count: number }>("/ai/messages/unread");
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao buscar contagem" };
  }
}

export async function markAllRead(): Promise<ActionResult> {
  try {
    await serverApi.patch("/ai/messages/read", {});
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao marcar como lido" };
  }
}

export async function archiveAiMessages(): Promise<ActionResult> {
  try {
    await serverApi.patch("/ai/messages/archive", {});
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao arquivar conversa" };
  }
}

export async function clearAiMemory(): Promise<ActionResult> {
  try {
    await serverApi.delete("/ai/memory");
    return { success: true };
  } catch (error) {
    if (error instanceof ServerApiError) return { success: false, error: error.message };
    return { success: false, error: "Erro ao limpar memória" };
  }
}
