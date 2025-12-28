import type { DailySummary, MonthlySummary, CategorySummary } from "@dindin/shared";
import { transactions, getTransactionsByDate, getTransactionsByMonth } from "./transactions";
import { categories, getCategoryById } from "./categories";

export * from "./categories";
export * from "./transactions";
export * from "./user";

// Calcula resumo diario
export function getDailySummary(date: string): DailySummary {
  const dayTransactions = getTransactionsByDate(date);

  const totalIncome = dayTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = dayTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    date,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactionCount: dayTransactions.length,
  };
}

// Calcula resumo mensal
export function getMonthlySummary(month: string): MonthlySummary {
  const monthTransactions = getTransactionsByMonth(month);

  const totalIncome = monthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  // Agrupa por categoria
  const expensesByCategory = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      if (!acc[t.categoryId]) {
        acc[t.categoryId] = { total: 0, count: 0 };
      }
      acc[t.categoryId].total += t.amount;
      acc[t.categoryId].count += 1;
      return acc;
    }, {} as Record<string, { total: number; count: number }>);

  const byCategory: CategorySummary[] = Object.entries(expensesByCategory)
    .map(([categoryId, data]) => ({
      categoryId,
      category: getCategoryById(categoryId)!,
      total: data.total,
      percentage: totalExpense > 0 ? (data.total / totalExpense) * 100 : 0,
      count: data.count,
    }))
    .sort((a, b) => b.total - a.total);

  const topExpenseCategory = byCategory[0];

  // Gera insight
  let insight = "Sem gastos este mes!";
  if (topExpenseCategory) {
    const pct = Math.round(topExpenseCategory.percentage);
    insight = `Voce gastou ${pct}% com ${topExpenseCategory.category.emoji} ${topExpenseCategory.category.name} este mes`;
  }

  return {
    month,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    byCategory,
    topExpenseCategory,
    insight,
  };
}

// Saldo total
export function getTotalBalance(): number {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return income - expense;
}

// Formata valor em reais
export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

// Data amigavel
export function formatDateFriendly(date: string): string {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (date === today) return "Hoje";
  if (date === yesterday) return "Ontem";

  return new Date(date + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
  });
}
