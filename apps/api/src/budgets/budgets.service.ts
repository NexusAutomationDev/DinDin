import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertBudgetDto } from './dto/upsert-budget.dto';
import { Budget, BudgetSummaryItem } from '@dindin/shared';

@Injectable()
export class BudgetsService {
  private readonly logger = new Logger(BudgetsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async findAll(userId: string): Promise<Budget[]> {
    const budgets = await this.prisma.budget.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { createdAt: 'asc' },
    });

    return budgets.map((b) => ({
      id: b.id,
      categoryId: b.categoryId,
      category: {
        id: b.category.id,
        name: b.category.name,
        emoji: b.category.emoji,
        color: b.category.color,
        type: b.category.type,
      },
      limitAmount: b.limitAmount,
      month: b.month,
      ruleType: b.ruleType as Budget['ruleType'],
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));
  }

  async upsert(userId: string, dto: UpsertBudgetDto): Promise<Budget> {
    const budget = await this.prisma.budget.upsert({
      where: {
        userId_categoryId_month: {
          userId,
          categoryId: dto.categoryId,
          month: dto.month,
        },
      },
      create: {
        userId,
        categoryId: dto.categoryId,
        limitAmount: dto.limitAmount,
        month: dto.month,
        ruleType: dto.ruleType ?? 'custom',
      },
      update: {
        limitAmount: dto.limitAmount,
        ruleType: dto.ruleType ?? 'custom',
      },
      include: { category: true },
    });

    return {
      id: budget.id,
      categoryId: budget.categoryId,
      category: {
        id: budget.category.id,
        name: budget.category.name,
        emoji: budget.category.emoji,
        color: budget.category.color,
        type: budget.category.type,
      },
      limitAmount: budget.limitAmount,
      month: budget.month,
      ruleType: budget.ruleType as Budget['ruleType'],
      createdAt: budget.createdAt,
      updatedAt: budget.updatedAt,
    };
  }

  async delete(userId: string, id: string): Promise<void> {
    const budget = await this.prisma.budget.findFirst({ where: { id, userId } });
    if (!budget) throw new NotFoundException('Orçamento não encontrado');
    await this.prisma.budget.delete({ where: { id } });
  }

  async getSummary(userId: string, month?: string): Promise<BudgetSummaryItem[]> {
    const targetMonth = month ?? new Date().toISOString().slice(0, 7);
    const [year, m] = targetMonth.split('-').map(Number);

    const startOfMonth = new Date(Date.UTC(year, m - 1, 1));
    const endOfMonth = new Date(Date.UTC(year, m, 1));

    const budgets = await this.prisma.budget.findMany({
      where: { userId, month: targetMonth },
      include: { category: true },
    });

    // Agrega gastos por categoria no mês
    const spentByCategory = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        type: 'expense',
        date: { gte: startOfMonth, lt: endOfMonth },
        categoryId: { in: budgets.map((b) => b.categoryId) },
      },
      _sum: { amount: true },
    });

    const spentMap = new Map(
      spentByCategory.map((s) => [s.categoryId, s._sum.amount ?? 0]),
    );

    return budgets.map((b) => {
      const spentAmount = spentMap.get(b.categoryId) ?? 0;
      const remainingAmount = b.limitAmount - spentAmount;
      const percentageUsed =
        b.limitAmount > 0 ? (spentAmount / b.limitAmount) * 100 : 0;

      return {
        categoryId: b.categoryId,
        category: {
          id: b.category.id,
          name: b.category.name,
          emoji: b.category.emoji,
          color: b.category.color,
          type: b.category.type,
        },
        limitAmount: b.limitAmount,
        spentAmount,
        remainingAmount,
        percentageUsed: Math.round(percentageUsed * 10) / 10,
        isExceeded: spentAmount >= b.limitAmount,
      };
    });
  }

  async checkAndAlert(
    userId: string,
    categoryId: string,
    month: string,
  ): Promise<void> {
    const budget = await this.prisma.budget.findUnique({
      where: { userId_categoryId_month: { userId, categoryId, month } },
      include: { category: true },
    });

    if (!budget) return;

    const [year, m] = month.split('-').map(Number);
    const startOfMonth = new Date(Date.UTC(year, m - 1, 1));
    const endOfMonth = new Date(Date.UTC(year, m, 1));

    const agg = await this.prisma.transaction.aggregate({
      where: {
        userId,
        categoryId,
        type: 'expense',
        date: { gte: startOfMonth, lt: endOfMonth },
      },
      _sum: { amount: true },
    });

    const spent = agg._sum.amount ?? 0;
    if (spent < budget.limitAmount) return;

    const webhookUrl = this.configService.get<string>('N8N_WEBHOOK_URL');
    const secret = this.configService.get<string>('N8N_WEBHOOK_SECRET');

    if (!webhookUrl) {
      this.logger.warn('N8N_WEBHOOK_URL não configurado — alerta de budget ignorado');
      return;
    }

    await this.httpService.axiosRef.post(
      webhookUrl,
      {
        event: 'budget_exceeded',
        userId,
        categoryId,
        categoryName: budget.category.name,
        categoryEmoji: budget.category.emoji,
        limitAmount: budget.limitAmount,
        spentAmount: spent,
        overage: spent - budget.limitAmount,
        month,
      },
      {
        headers: { 'x-webhook-secret': secret ?? '' },
        timeout: 5000,
      },
    );

    this.logger.log(`Budget alert enviado para userId=${userId} categoria=${budget.category.name}`);
  }
}
