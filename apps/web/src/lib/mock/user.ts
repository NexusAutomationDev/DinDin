import type { User, StreakInfo, Goal } from "@dindin/shared";

export const mockUser: User = {
  id: "1",
  email: "joao@email.com",
  name: "Joao",
  avatarEmoji: "😎",
  streak: 7,
  lastActiveDate: new Date().toISOString().split("T")[0],
  createdAt: new Date("2024-01-01"),
  updatedAt: new Date(),
};

export const mockStreak: StreakInfo = {
  currentStreak: 7,
  longestStreak: 15,
  lastActiveDate: new Date().toISOString().split("T")[0],
  isActiveToday: true,
};

export const mockGoals: Goal[] = [
  {
    id: "1",
    title: "Nao estourar no role",
    emoji: "🍻",
    targetAmount: 20000, // R$ 200
    currentAmount: 8990, // R$ 89,90
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "weekly",
    isCompleted: false,
    createdAt: new Date(),
  },
  {
    id: "2",
    title: "Guardar pro PS5",
    emoji: "🎮",
    targetAmount: 400000, // R$ 4.000
    currentAmount: 150000, // R$ 1.500
    deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "monthly",
    isCompleted: false,
    createdAt: new Date(),
  },
  {
    id: "3",
    title: "Viagem fim de ano",
    emoji: "✈️",
    targetAmount: 300000, // R$ 3.000
    currentAmount: 300000,
    deadline: "2024-12-20",
    type: "event",
    isCompleted: true,
    createdAt: new Date(),
  },
];
