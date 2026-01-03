import { Injectable } from "@nestjs/common";
import { PrismaService, TransactionType as PrismaTransactionType } from "../prisma";
import {
  DailySummary,
  MonthlySummary,
  CategorySummary,
  TransactionType,
  ExpensiveDayAnalysis,
  DayOfWeekSummary,
  MonthlyComparison,
  MonthData,
  SpendingTrend,
  DailyTrendPoint,
  SpendingForecast,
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

  async getExpensiveDayAnalysis(userId: string, month?: string): Promise<ExpensiveDayAnalysis> {
    const dayNames = ["Domingo", "Segunda", "Terca", "Quarta", "Quinta", "Sexta", "Sabado"];

    // Se mes especificado, filtra por mes; senao, pega ultimos 90 dias
    let startDate: Date;
    let endDate: Date;

    if (month) {
      const [year, monthNum] = month.split("-").map(Number);
      startDate = new Date(year, monthNum - 1, 1);
      endDate = new Date(year, monthNum, 0, 23, 59, 59);
    } else {
      endDate = new Date();
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 90);
    }

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        type: true,
        amount: true,
        date: true,
      },
    });

    // Agrupa por dia da semana
    const dayStats = new Map<number, {
      totalExpense: number;
      totalIncome: number;
      count: number;
      daysWithTransactions: Set<string>;
    }>();

    // Inicializa todos os dias
    for (let i = 0; i < 7; i++) {
      dayStats.set(i, {
        totalExpense: 0,
        totalIncome: 0,
        count: 0,
        daysWithTransactions: new Set(),
      });
    }

    for (const transaction of transactions) {
      const dayOfWeek = transaction.date.getDay();
      const stats = dayStats.get(dayOfWeek)!;
      const dateKey = transaction.date.toISOString().split("T")[0];

      stats.daysWithTransactions.add(dateKey);
      stats.count++;

      if (transaction.type === "expense") {
        stats.totalExpense += transaction.amount;
      } else {
        stats.totalIncome += transaction.amount;
      }
    }

    const byDayOfWeek: DayOfWeekSummary[] = Array.from(dayStats.entries()).map(
      ([dayOfWeek, stats]) => ({
        dayOfWeek,
        dayName: dayNames[dayOfWeek],
        totalExpense: stats.totalExpense,
        totalIncome: stats.totalIncome,
        transactionCount: stats.count,
        averageExpense: stats.daysWithTransactions.size > 0
          ? Math.round(stats.totalExpense / stats.daysWithTransactions.size)
          : 0,
      })
    );

    // Encontra o dia mais e menos caro (por media de gastos)
    const daysWithExpenses = byDayOfWeek.filter((d) => d.totalExpense > 0);

    const mostExpensiveDay = daysWithExpenses.length > 0
      ? daysWithExpenses.reduce((max, day) =>
          day.averageExpense > max.averageExpense ? day : max
        )
      : null;

    const leastExpensiveDay = daysWithExpenses.length > 0
      ? daysWithExpenses.reduce((min, day) =>
          day.averageExpense < min.averageExpense ? day : min
        )
      : null;

    return {
      mostExpensiveDay,
      leastExpensiveDay,
      byDayOfWeek,
    };
  }

  async getMonthlyComparison(userId: string, months: number = 6): Promise<MonthlyComparison> {
    // Limit months to prevent abuse
    const safeMonths = Math.min(Math.max(months, 1), 24);

    const monthNames = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    const now = new Date();

    // Calculate date range for all months at once
    const oldestDate = new Date(now.getFullYear(), now.getMonth() - safeMonths + 1, 1);
    const newestDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Single query for all transactions in the date range
    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: oldestDate,
          lte: newestDate,
        },
      },
      select: { type: true, amount: true, date: true },
    });

    // Aggregate transactions by month in memory
    const monthlyTotals = new Map<string, { income: number; expense: number }>();

    for (const t of transactions) {
      const monthKey = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, "0")}`;
      const current = monthlyTotals.get(monthKey) || { income: 0, expense: 0 };

      if (t.type === "income") {
        current.income += t.amount;
      } else {
        current.expense += t.amount;
      }

      monthlyTotals.set(monthKey, current);
    }

    // Build months data array
    const monthsData: MonthData[] = [];
    for (let i = safeMonths - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

      const totals = monthlyTotals.get(monthKey) || { income: 0, expense: 0 };

      monthsData.push({
        month: monthKey,
        monthName: monthNames[month],
        totalIncome: totals.income,
        totalExpense: totals.expense,
        balance: totals.income - totals.expense,
      });
    }

    // Calcula variação percentual entre último e penúltimo mês
    const lastMonth = monthsData[monthsData.length - 1];
    const previousMonth = monthsData.length >= 2 ? monthsData[monthsData.length - 2] : null;

    const percentageChange = {
      income: previousMonth?.totalIncome && previousMonth.totalIncome > 0
        ? Math.round(((lastMonth.totalIncome - previousMonth.totalIncome) / previousMonth.totalIncome) * 100)
        : 0,
      expense: previousMonth?.totalExpense && previousMonth.totalExpense > 0
        ? Math.round(((lastMonth.totalExpense - previousMonth.totalExpense) / previousMonth.totalExpense) * 100)
        : 0,
    };

    return { months: monthsData, percentageChange };
  }

  async getSpendingTrend(userId: string, days: number = 30): Promise<SpendingTrend> {
    // Limit days to prevent abuse
    const safeDays = Math.min(Math.max(days, 1), 365);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - safeDays + 1);
    startDate.setHours(0, 0, 0, 0);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: { type: true, amount: true, date: true },
      orderBy: { date: "asc" },
    });

    // Agrupa por dia
    const dailyMap = new Map<string, { expense: number; income: number }>();

    // Inicializa todos os dias do período
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split("T")[0];
      dailyMap.set(dateKey, { expense: 0, income: 0 });
    }

    for (const t of transactions) {
      const dateKey = t.date.toISOString().split("T")[0];
      const day = dailyMap.get(dateKey);
      if (day) {
        if (t.type === "expense") {
          day.expense += t.amount;
        } else {
          day.income += t.amount;
        }
      }
    }

    let cumulativeExpense = 0;
    let cumulativeIncome = 0;

    const data: DailyTrendPoint[] = Array.from(dailyMap.entries()).map(([date, values]) => {
      cumulativeExpense += values.expense;
      cumulativeIncome += values.income;
      return {
        date,
        expense: values.expense,
        income: values.income,
        cumulativeExpense,
        cumulativeIncome,
      };
    });

    return {
      data,
      period: {
        start: startDate.toISOString().split("T")[0],
        end: endDate.toISOString().split("T")[0],
      },
    };
  }

  async getSpendingForecast(userId: string): Promise<SpendingForecast> {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0);
    const daysInMonth = endOfMonth.getDate();
    const daysElapsed = now.getDate();
    const daysRemaining = daysInMonth - daysElapsed;

    // Transações do mês atual
    const currentTransactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startOfMonth,
          lte: now,
        },
      },
      select: { type: true, amount: true },
    });

    const currentExpense = currentTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const currentIncome = currentTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    // Média diária
    const dailyAverageExpense = daysElapsed > 0 ? Math.round(currentExpense / daysElapsed) : 0;
    const dailyAverageIncome = daysElapsed > 0 ? Math.round(currentIncome / daysElapsed) : 0;

    // Projeção para o mês completo
    const projectedExpense = currentExpense + (dailyAverageExpense * daysRemaining);
    const projectedIncome = currentIncome + (dailyAverageIncome * daysRemaining);
    const projectedBalance = projectedIncome - projectedExpense;

    // Mês anterior para comparação
    const lastMonthStart = new Date(year, month - 1, 1);
    const lastMonthEnd = new Date(year, month, 0, 23, 59, 59);

    const lastMonthTransactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: lastMonthStart,
          lte: lastMonthEnd,
        },
      },
      select: { type: true, amount: true },
    });

    const lastMonthExpense = lastMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthIncome = lastMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const comparedToLastMonth = {
      expense: lastMonthExpense > 0
        ? Math.round(((projectedExpense - lastMonthExpense) / lastMonthExpense) * 100)
        : 0,
      income: lastMonthIncome > 0
        ? Math.round(((projectedIncome - lastMonthIncome) / lastMonthIncome) * 100)
        : 0,
    };

    return {
      currentMonth: `${year}-${String(month + 1).padStart(2, "0")}`,
      daysElapsed,
      daysRemaining,
      currentExpense,
      currentIncome,
      projectedExpense,
      projectedIncome,
      projectedBalance,
      dailyAverageExpense,
      dailyAverageIncome,
      comparedToLastMonth,
    };
  }
}
