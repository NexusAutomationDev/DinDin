// === ENUMS ===
export type TransactionType = "income" | "expense";
export type CategoryType = "income" | "expense";
export type GoalType = "weekly" | "monthly" | "event";
export type RecurringTransactionStatus = "active" | "paused";
export type ScheduledTransactionStatus = "pending" | "completed" | "cancelled";

// === USER ===
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  streak: number;
  lastActiveDate?: string;
  lastLoginAt?: Date | null; // Ultimo login do usuario
  hasCompletedOnboarding: boolean; // Se ja viu o tutorial
  scheduledDeletionAt?: string | null; // Data agendada para exclusao (30 dias apos solicitacao)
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
  recurringTransactionId?: string | null;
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
  currentAmount: number; // Calculado: (saldo * percentage / 100), limitado a targetAmount
  percentage: number; // % do saldo que vai pra essa meta (0-100)
  deadline: string;
  type: GoalType;
  isCompleted: boolean;
  createdAt: Date;
}

export interface CreateGoalDTO {
  title: string;
  emoji: string;
  targetAmount: number;
  percentage: number; // % do saldo (0-100)
  deadline: string;
  type: GoalType;
}

// === RECURRING TRANSACTION ===
export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number; // em centavos
  description: string;
  categoryId: string;
  category?: Category;
  dayOfMonth: number; // 1-31
  status: RecurringTransactionStatus;
  startDate: string; // YYYY-MM-DD
  endDate?: string | null;
  lastGeneratedAt?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRecurringTransactionDTO {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  dayOfMonth: number;
  startDate?: string;
}

export interface UpdateRecurringTransactionDTO {
  amount?: number;
  description?: string;
  categoryId?: string;
  dayOfMonth?: number;
  status?: RecurringTransactionStatus;
  endDate?: string | null;
}

// === SCHEDULED TRANSACTION ===
export interface ScheduledTransaction {
  id: string;
  type: TransactionType;
  amount: number; // em centavos
  description: string;
  categoryId: string;
  category?: Category;
  scheduledDate: string; // YYYY-MM-DD
  status: ScheduledTransactionStatus;
  transactionId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScheduledTransactionDTO {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  scheduledDate: string; // YYYY-MM-DD (deve ser data futura)
}

export interface UpdateScheduledTransactionDTO {
  amount?: number;
  description?: string;
  categoryId?: string;
  scheduledDate?: string;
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

// === DAY OF WEEK SUMMARY ===
export interface DayOfWeekSummary {
  dayOfWeek: number; // 0 = Domingo, 1 = Segunda, ..., 6 = Sabado
  dayName: string;
  totalExpense: number;
  totalIncome: number;
  transactionCount: number;
  averageExpense: number;
}

export interface ExpensiveDayAnalysis {
  mostExpensiveDay: DayOfWeekSummary | null;
  leastExpensiveDay: DayOfWeekSummary | null;
  byDayOfWeek: DayOfWeekSummary[];
}

// === STREAK ===
export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  isActiveToday: boolean;
}

// === PAGINATION ===
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// === BALANCE ===
export interface BalanceInfo {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

// === USER STREAK ===
export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  isActiveToday: boolean;
}

// === BADGE ===
export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  emoji: string;
  createdAt: Date;
}

export interface UserBadge {
  id: string;
  badgeId: string;
  badge: Badge;
  unlockedAt: Date;
}

export interface BadgeWithStatus extends Badge {
  unlocked: boolean;
  unlockedAt?: Date;
}

// === NOTIFICATION ===
export type DevicePlatform = "web" | "android" | "ios";

export interface DeviceToken {
  id: string;
  token: string;
  platform: DevicePlatform;
  createdAt: Date;
}

export interface NotificationPreference {
  id: string;
  dailyReminder: boolean;
  dailyReminderTime: string;
  goalAlerts: boolean;
  streakAlerts: boolean;
  weeklyReport: boolean;
}

export interface UpdateNotificationPreferenceDTO {
  dailyReminder?: boolean;
  dailyReminderTime?: string;
  goalAlerts?: boolean;
  streakAlerts?: boolean;
  weeklyReport?: boolean;
}

export interface RegisterDeviceDTO {
  token: string;
  platform: DevicePlatform;
}

// === MONTHLY COMPARISON ===
export interface MonthlyComparison {
  months: MonthData[];
  percentageChange: {
    income: number;
    expense: number;
  };
}

export interface MonthData {
  month: string; // YYYY-MM
  monthName: string; // "Janeiro", "Fevereiro", etc.
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

// === SPENDING TREND ===
export interface SpendingTrend {
  data: DailyTrendPoint[];
  period: {
    start: string;
    end: string;
  };
}

export interface DailyTrendPoint {
  date: string; // YYYY-MM-DD
  expense: number;
  income: number;
  cumulativeExpense: number;
  cumulativeIncome: number;
}

// === SPENDING FORECAST ===
export interface SpendingForecast {
  currentMonth: string;
  daysElapsed: number;
  daysRemaining: number;
  currentExpense: number;
  currentIncome: number;
  projectedExpense: number;
  projectedIncome: number;
  projectedBalance: number;
  dailyAverageExpense: number;
  comparedToLastMonth: {
    expense: number; // percentual
    income: number;
  };
}

// === API ===
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// === BUDGET ===
export type BudgetRuleType = "needs" | "wants" | "savings" | "custom";

export interface Budget {
  id: string;
  categoryId: string;
  category?: Category;
  limitAmount: number; // em centavos
  month: string; // YYYY-MM
  ruleType: BudgetRuleType;
  createdAt: Date;
  updatedAt: Date;
}

export interface BudgetSummaryItem {
  categoryId: string;
  category: Category;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number; // 0-100+
  isExceeded: boolean;
}

export interface UpsertBudgetDTO {
  categoryId: string;
  limitAmount: number; // em centavos
  month: string; // YYYY-MM
  ruleType?: BudgetRuleType;
}

// === DEBT ===
export type DebtType =
  | "cartao_credito"
  | "emprestimo"
  | "cheque_especial"
  | "financiamento"
  | "outro";

export interface Debt {
  id: string;
  name: string;
  emoji: string;
  totalAmount: number; // valor original em centavos
  currentBalance: number; // saldo devedor atual em centavos
  interestRate: number; // % ao mes
  minimumPayment: number; // em centavos
  creditor?: string | null;
  dueDay: number; // 1-31
  type: DebtType;
  isActive: boolean;
  payments?: DebtPayment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DebtPayment {
  id: string;
  debtId: string;
  amount: number; // em centavos
  paidAt: string; // YYYY-MM-DD
  note?: string | null;
  createdAt: Date;
}

export interface DebtPayoffPlan {
  method: "snowball" | "avalanche";
  totalMonths: number;
  totalInterestPaid: number; // em centavos
  totalAmountPaid: number; // em centavos
  order: string[]; // debt IDs na ordem de quitacao
}

export interface CreateDebtDTO {
  name: string;
  emoji: string;
  totalAmount: number; // em centavos
  currentBalance: number; // em centavos
  interestRate: number; // % ao mes
  minimumPayment: number; // em centavos
  creditor?: string;
  dueDay: number; // 1-31
  type: DebtType;
}

export interface UpdateDebtDTO {
  name?: string;
  emoji?: string;
  totalAmount?: number;
  currentBalance?: number;
  interestRate?: number;
  minimumPayment?: number;
  creditor?: string;
  dueDay?: number;
  type?: DebtType;
  isActive?: boolean;
}

export interface PayDebtDTO {
  amount: number; // em centavos
  paidAt?: string; // YYYY-MM-DD
  note?: string;
}

// === AI CHAT ===
export type AiMessageRole = "user" | "assistant";

export interface AiMessage {
  id: string;
  role: AiMessageRole;
  content: string;
  isRead: boolean;
  trigger?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
}

export interface SendAiMessageDTO {
  content: string;
}
