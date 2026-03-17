import { apiClient } from '../utils/api-client';
import type { AiMessage, PaginatedResponse, SendAiMessageResponse } from '@dindin/shared';

export async function getAiMessages(page = 1): Promise<PaginatedResponse<AiMessage>> {
  const response = await apiClient.get<PaginatedResponse<AiMessage>>(`/ai/messages?page=${page}&limit=50`);
  return response.data;
}

export interface AiFile {
  uri: string;
  name: string;
  mimeType: string;
}

export async function sendAiMessage(content: string, file?: AiFile): Promise<SendAiMessageResponse> {
  if (file) {
    const fd = new FormData();
    if (content) fd.append('content', content);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fd.append('file', { uri: file.uri, name: file.name, type: file.mimeType } as any);
    const response = await apiClient.post<SendAiMessageResponse>('/ai/messages', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
    return response.data;
  }
  const response = await apiClient.post<SendAiMessageResponse>('/ai/messages', { content }, { timeout: 60000 });
  return response.data;
}

export async function getUnreadCount(): Promise<{ count: number }> {
  const response = await apiClient.get<{ count: number }>('/ai/messages/unread');
  return response.data;
}

export async function markAllRead(): Promise<void> {
  await apiClient.patch('/ai/messages/read', {});
}

export async function archiveAiMessages(): Promise<void> {
  await apiClient.patch('/ai/messages/archive', {});
}

export async function clearAiMemory(): Promise<void> {
  await apiClient.delete('/ai/memory');
}
