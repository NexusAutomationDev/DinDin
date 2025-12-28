import { Injectable } from "@nestjs/common";
import { PrismaService, TransactionType as PrismaTransactionType } from "../prisma";
import {
  DailySummary,
  MonthlySummary,
  CategorySummary,
  TransactionType,
} from "@dindin/shared";

@Injectable()
export class SummaryService {
  constructor(private prisma: PrismaService) {}

  async getDailySummary(userId: string, date?: string): Promise<DailySummary> {
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: targetDate,
          lt: nextDay,
        },
      },
    });

    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      date: targetDate.toISOString().split("T")[0],
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: transactions.length,
    };
  }

  async getMonthlySummary(userId: string, month?: string): Promise<MonthlySummary> {
    const targetMonth = month || new Date().toISOString().slice(0, 7);
    const [year, monthNum] = targetMonth.split("-").map(Number);

    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: { category: true },
    });

    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    // Agregar por categoria
    const categoryMap = new Map<string, {
      categoryId: string;
      category: { id: string; name: string; emoji: string; color: string; type: PrismaTransactionType };
      total: number;
      count: number;
    }>();

    for (const transaction of transactions) {
      const existing = categoryMap.get(transaction.categoryId);
      if (existing) {
        existing.total += transaction.amount;
        existing.count++;
      } else {
        categoryMap.set(transaction.categoryId, {
          categoryId: transaction.categoryId,
          category: transaction.category,
          total: transaction.amount,
          count: 1,
        });
      }
    }

    const byCategory: CategorySummary[] = Array.from(categoryMap.values())
      .map((item) => ({
        categoryId: item.categoryId,
        category: {
          id: item.category.id,
          name: item.category.name,
          emoji: item.category.emoji,
          color: item.category.color,
          type: item.category.type as TransactionType,
        },
        total: item.total,
        percentage: totalExpense > 0 && item.category.type === "expense"
          ? Math.round((item.total / totalExpense) * 100)
          : totalIncome > 0 && item.category.type === "income"
          ? Math.round((item.total / totalIncome) * 100)
          : 0,
        count: item.count,
      }))
      .sort((a, b) => b.total - a.total);

    const topExpenseCategory = byCategory.find(
      (c) => c.category.type === "expense"
    );

    const insight = this.generateInsight(byCategory, totalExpense, totalIncome);

    return {
      month: targetMonth,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      byCategory,
      topExpenseCategory,
      insight,
    };
  }

  async getBalance(userId: string): Promise<{ balance: number }> {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId },
      select: { type: true, amount: true },
    });

    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return { balance: totalIncome - totalExpense };
  }

  private generateInsight(
    byCategory: CategorySummary[],
    totalExpense: number,
    totalIncome: number
  ): string {
    if (totalExpense === 0 && totalIncome === 0) {
      return "Nenhuma movimentacao este mes";
    }

    const topExpense = byCategory.find((c) => c.category.type === "expense");

    if (topExpense && topExpense.percentage >= 30) {
      return `Voce gastou ${topExpense.percentage}% com ${topExpense.category.name}`;
    }

    if (totalIncome > totalExpense) {
      const savings = Math.round(((totalIncome - totalExpense) / totalIncome) * 100);
      return `Parabens! Voce economizou ${savings}% da sua renda`;
    }

    if (totalExpense > totalIncome) {
      return "Atencao! Seus gastos superaram sua renda este mes";
    }

    return "Suas financas estao equilibradas";
  }
}
