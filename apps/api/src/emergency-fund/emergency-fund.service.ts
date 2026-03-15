import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { EmergencyFundStatus } from '@dindin/shared';

@Injectable()
export class EmergencyFundService {
  private readonly logger = new Logger(EmergencyFundService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getStatus(userId: string): Promise<EmergencyFundStatus> {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

    // Média de gastos dos últimos 3 meses
    const expensesAgg = await this.prisma.transaction.aggregate({
      where: {
        userId,
        type: 'expense',
        date: { gte: threeMonthsAgo },
      },
      _sum: { amount: true },
    });

    const totalExpenses = expensesAgg._sum.amount ?? 0;
    const avgMonthlyExpenses = Math.round(totalExpenses / 3);
    const targetAmount = avgMonthlyExpenses * 6;

    // Busca a meta de fundo de emergência
    const goal = await this.prisma.goal.findFirst({
      where: { userId, type: 'emergency_fund' },
    });

    // O currentAmount do fundo é o próprio campo currentAmount da goal
    // (o GoalsService o mantém atualizado pelo saldo alocado)
    const currentAmount = goal?.currentAmount ?? 0;
    const monthsCovered =
      avgMonthlyExpenses > 0
        ? Math.round((currentAmount / avgMonthlyExpenses) * 10) / 10
        : 0;
    const percentage =
      targetAmount > 0
        ? Math.round((currentAmount / targetAmount) * 100)
        : 0;

    return {
      targetAmount,
      currentAmount,
      monthsCovered,
      targetMonths: 6,
      avgMonthlyExpenses,
      percentage,
      goalId: goal?.id ?? null,
    };
  }

  async setupGoal(userId: string): Promise<{ goalId: string }> {
    const status = await this.getStatus(userId);
    const deadline = new Date();
    deadline.setFullYear(deadline.getFullYear() + 2);

    const existing = await this.prisma.goal.findFirst({
      where: { userId, type: 'emergency_fund' },
    });

    if (existing) {
      const updated = await this.prisma.goal.update({
        where: { id: existing.id },
        data: { targetAmount: status.targetAmount },
      });
      return { goalId: updated.id };
    }

    const created = await this.prisma.goal.create({
      data: {
        userId,
        title: 'Fundo de Emergência',
        emoji: '🛡️',
        targetAmount: status.targetAmount > 0 ? status.targetAmount : 100000, // mínimo R$1.000
        type: 'emergency_fund',
        percentage: 0,
        deadline,
      },
    });

    return { goalId: created.id };
  }
}
