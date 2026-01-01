"use server";

import { serverApi } from "@/lib/server-api";
import type { NotificationPreference, DevicePlatform } from "@dindin/shared";

interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function registerDevice(
  token: string,
  platform: DevicePlatform
): Promise<ActionResult<{ id: string }>> {
  try {
    const result = await serverApi.post<{ id: string }>("/notifications/register", {
      token,
      platform,
    });
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function unregisterDevice(token: string): Promise<ActionResult<void>> {
  try {
    await serverApi.delete(`/notifications/unregister?token=${encodeURIComponent(token)}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function getNotificationPreferences(): Promise<ActionResult<NotificationPreference>> {
  try {
    const prefs = await serverApi.get<NotificationPreference>("/notifications/preferences");
    return { success: true, data: prefs };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function updateNotificationPreferences(
  data: Partial<NotificationPreference>
): Promise<ActionResult<NotificationPreference>> {
  try {
    const prefs = await serverApi.patch<NotificationPreference>("/notifications/preferences", data);
    return { success: true, data: prefs };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}
