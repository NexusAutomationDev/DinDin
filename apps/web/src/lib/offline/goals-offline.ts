"use client";

import {
  saveGoals,
  getOfflineGoals,
  addOfflineGoal,
  addPendingAction,
} from "./db";
import { getGoals, createGoal } from "@/app/actions/goals";
import type { Goal, CreateGoalDTO } from "@dindin/shared";

// Generate a temporary ID for offline goals
function generateTempId(): string {
  return `offline_goal_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

// Fetch goals with offline fallback
export async function fetchGoalsWithOffline(): Promise<{ data: Goal[]; isOffline: boolean }> {
  // Try to fetch from server first
  if (navigator.onLine) {
    try {
      const result = await getGoals();
      if (result.success && result.data) {
        // Cache the data locally
        await saveGoals(result.data);
        return { data: result.data, isOffline: false };
      }
    } catch (error) {
      console.error("Failed to fetch goals:", error);
    }
  }

  // Fallback to offline cache
  const cached = await getOfflineGoals();

  // Sort by creation date descending
  const sorted = cached.sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return { data: sorted, isOffline: true };
}

// Create goal with offline support
export async function createGoalWithOffline(
  input: CreateGoalDTO
): Promise<{ success: boolean; data?: Goal; isOffline: boolean; error?: string }> {
  const tempId = generateTempId();
  const now = new Date().toISOString();

  // Create a temporary goal object
  const tempGoal: Goal = {
    id: tempId,
    title: input.title,
    targetAmount: input.targetAmount,
    currentAmount: 0,
    percentage: input.percentage,
    deadline: input.deadline,
    emoji: input.emoji,
    type: input.type,
    isCompleted: false,
    createdAt: new Date(now),
  };

  // If online, try to create on server
  if (navigator.onLine) {
    try {
      const result = await createGoal(input);
      if (result.success && result.data) {
        // Save to local cache
        await addOfflineGoal(result.data);
        return { success: true, data: result.data, isOffline: false };
      }
      return { success: false, error: result.error, isOffline: false };
    } catch (error) {
      console.error("Failed to create goal:", error);
      // Fall through to offline mode
    }
  }

  // Save locally and queue for sync
  await addOfflineGoal({ ...tempGoal, _offline: true });
  await addPendingAction({
    type: "create_goal",
    payload: { ...input, id: tempId },
  });

  return { success: true, data: tempGoal, isOffline: true };
}
