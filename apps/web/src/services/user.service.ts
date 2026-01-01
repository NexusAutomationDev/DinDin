import { api } from "./api";
import type { User, StreakInfo } from "@dindin/shared";

type UpdateUserInput = {
  name?: string;
  avatarEmoji?: string;
};

export const userService = {
  async getMe(): Promise<User> {
    return api.get<User>("/users/me");
  },

  async update(input: UpdateUserInput): Promise<User> {
    return api.patch<User>("/users/me", input);
  },

  async getStreak(): Promise<StreakInfo> {
    return api.get<StreakInfo>("/users/me/streak");
  },
};
