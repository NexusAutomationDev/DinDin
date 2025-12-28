// === ENUMS ===
export type TransactionType = "income" | "expense";
export type CategoryType = "income" | "expense";
export type GoalType = "weekly" | "monthly" | "event";

// === USER ===
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  streak: number;
  lastActiveDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

// === CATEGORY ===
export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
  type: CategoryType;
}

// === TRANSACTION ===
export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // em centavos
  description: string;
  categoryId: string;
  category?: Category;
  date: string; // YYYY-MM-DD
  createdAt: Date;
}

export interface CreateTransactionDTO {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  date?: string;
}

// === GOAL ===
export interface Goal {
  id: string;
  title: string;
  emoji: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  type: GoalType;
  isCompleted: boolean;
  createdAt: Date;
}

export interface CreateGoalDTO {
  title: string;
  emoji: string;
  targetAmount: number;
  deadline: string;
  type: GoalType;
}

// === SUMMARY ===
export interface DailySummary {
  date: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: CategorySummary[];
  topExpenseCategory?: CategorySummary;
  insight: string;
}

export interface CategorySummary {
  categoryId: string;
  category: Category;
  total: number;
  percentage: number;
  count: number;
}

// === STREAK ===
export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  isActiveToday: boolean;
}

// === API ===
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
