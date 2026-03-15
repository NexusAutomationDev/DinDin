import { apiClient } from '../utils/api-client';
import type { AiMessage, PaginatedResponse } from '@dindin/shared';

export async function getAiMessages(page = 1): Promise<PaginatedResponse<AiMessage>> {
  const response = await apiClient.get<PaginatedResponse<AiMessage>>(`/ai/messages?page=${page}&limit=50`);
  return response.data;
}

export async function sendAiMessage(content: string): Promise<AiMessage> {
  const response = await apiClient.post<AiMessage>('/ai/messages', { content });
  return response.data;
}

export async function getUnreadCount(): Promise<{ count: number }> {
  const response = await apiClient.get<{ count: number }>('/ai/messages/unread');
  return response.data;
}

export async function markAllRead(): Promise<void> {
  await apiClient.patch('/ai/messages/read', {});
}
