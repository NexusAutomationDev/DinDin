"use server";

import { serverApi } from "@/lib/server-api";
import type { BadgeWithStatus } from "@dindin/shared";

interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function getMyBadges(): Promise<ActionResult<BadgeWithStatus[]>> {
  try {
    const badges = await serverApi.get<BadgeWithStatus[]>("/badges/me");
    return { success: true, data: badges };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function checkBadges(): Promise<ActionResult<{ unlocked: string[] }>> {
  try {
    const result = await serverApi.post<{ unlocked: string[] }>("/badges/check", {});
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}
