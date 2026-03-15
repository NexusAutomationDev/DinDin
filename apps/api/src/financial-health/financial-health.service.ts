import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { FinancialHealthScore, NetWorth } from '@dindin/shared';

@Injectable()
export class FinancialHealthService {
  private readonly logger = new Logger(FinancialHealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getScore(userId: string): Promise<FinancialHealthScore> {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [budgetSummary, monthlyTotals, activeDebts, emergencyGoal, user, threeMonthExpenses] =
      await Promise.all([
        // Orçamentos do mês
        this.prisma.budget.findMany({
          where: { userId, month: currentMonth },
        }),
        // Totais do mês (income + expense)
        this.prisma.transaction.groupBy({
          by: ['type'],
          where: { userId, date: { gte: monthStart, lte: monthEnd } },
          _sum: { amount: true },
        }),
        // Dívidas ativas
        this.prisma.debt.findMany({
          where: { userId, isActive: true },
          select: { currentBalance: true, minimumPayment: true },
        }),
        // Meta de fundo de emergência
        this.prisma.goal.findFirst({
          where: { userId, type: 'emergency_fund' },
        }),
        // Streak do usuário
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { streak: true },
        }),
        // Média de gastos últimos 3 meses (para calcular meses cobertos)
        this.prisma.transaction.aggregate({
          where: {
            userId,
            type: 'expense',
            date: { gte: new Date(now.getFullYear(), now.getMonth() - 3, 1) },
          },
          _sum: { amount: true },
        }),
      ]);

    const monthlyIncome =
      monthlyTotals.find((t) => t.type === 'income')?._sum.amount ?? 0;
    const monthlyExpenses =
      monthlyTotals.find((t) => t.type === 'expense')?._sum.amount ?? 0;

    // === 1. BUDGET (0-20) ===
    let budgetScore = 20;
    if (budgetSummary.length > 0) {
      const categories = await this.prisma.transaction.groupBy({
        by: ['categoryId'],
        where: {
          userId,
          type: 'expense',
          date: { gte: monthStart, lte: monthEnd },
        },
        _sum: { amount: true },
      });

      let exceeded = 0;
      for (const budget of budgetSummary) {
        const spent =
          categories.find((c) => c.categoryId === budget.categoryId)?._sum.amount ?? 0;
        if (spent > budget.limitAmount) exceeded++;
      }
      budgetScore = Math.max(0, 20 - exceeded * 4);
    }

    // === 2. SAVINGS (0-20) ===
    let savingsScore = 0;
    if (monthlyIncome > 0) {
      const savingsRate = (monthlyIncome - monthlyExpenses) / monthlyIncome;
      if (savingsRate >= 0.2) savingsScore = 20;
      else if (savingsRate > 0) savingsScore = Math.round(savingsRate / 0.2 * 20);
    }

    // === 3. DEBT (0-20) ===
    let debtScore = 20;
    if (activeDebts.length > 0 && monthlyIncome > 0) {
      const totalMinPayment = activeDebts.reduce((sum, d) => sum + d.minimumPayment, 0);
      const debtToIncome = totalMinPayment / monthlyIncome;
      if (debtToIncome <= 0.1) debtScore = 20;
      else if (debtToIncome <= 0.3) debtScore = 15;
      else if (debtToIncome <= 0.5) debtScore = 8;
      else debtScore = 0;
    } else if (activeDebts.length > 0) {
      debtScore = 8;
    }

    // === 4. EMERGENCY FUND (0-20) ===
    let emergencyScore = 0;
    if (emergencyGoal) {
      const avgMonthlyExpenses = Math.round((threeMonthExpenses._sum.amount ?? 0) / 3);
      if (avgMonthlyExpenses > 0) {
        const monthsCovered = emergencyGoal.currentAmount / avgMonthlyExpenses;
        emergencyScore = Math.min(20, Math.round((monthsCovered / 6) * 20));
      }
    }

    // === 5. STREAK (0-20) ===
    const streak = user?.streak ?? 0;
    let streakScore = 0;
    if (streak >= 30) streakScore = 20;
    else if (streak >= 14) streakScore = 15;
    else if (streak >= 7) streakScore = 10;
    else if (streak >= 1) streakScore = 5;

    const total = budgetScore + savingsScore + debtScore + emergencyScore + streakScore;

    let level: FinancialHealthScore['level'];
    if (total >= 85) level = 'excelente';
    else if (total >= 70) level = 'bom';
    else if (total >= 55) level = 'regular';
    else if (total >= 40) level = 'atenção';
    else level = 'crítico';

    return {
      total,
      breakdown: {
        budget: budgetScore,
        savings: savingsScore,
        debt: debtScore,
        emergency: emergencyScore,
        streak: streakScore,
      },
      level,
    };
  }

  async getNetWorth(userId: string): Promise<NetWorth> {
    const [investments, goals, debts] = await Promise.all([
      this.prisma.investment.aggregate({
        where: { userId, isActive: true },
        _sum: { currentValue: true },
      }),
      this.prisma.goal.aggregate({
        where: { userId },
        _sum: { currentAmount: true },
      }),
      this.prisma.debt.aggregate({
        where: { userId, isActive: true },
        _sum: { currentBalance: true },
      }),
    ]);

    const investmentsValue = investments._sum.currentValue ?? 0;
    const goalsValue = goals._sum.currentAmount ?? 0;
    const debtsValue = debts._sum.currentBalance ?? 0;

    const assets = investmentsValue + goalsValue;
    const liabilities = debtsValue;

    return {
      assets,
      liabilities,
      netWorth: assets - liabilities,
      breakdown: {
        investments: investmentsValue,
        goals: goalsValue,
        debts: debtsValue,
      },
    };
  }
}
