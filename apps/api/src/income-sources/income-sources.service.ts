import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { IncomeSource, IncomeSummary, IncomeSourceType } from '@dindin/shared';
import { CreateIncomeSourceDto } from './dto/create-income-source.dto';
import { UpdateIncomeSourceDto } from './dto/update-income-source.dto';

const FREQ_MULTIPLIER: Record<string, number> = {
  weekly: 4.33,
  biweekly: 2.17,
  monthly: 1,
  yearly: 1 / 12,
  variable: 1,
};

@Injectable()
export class IncomeSourcesService {
  private readonly logger = new Logger(IncomeSourcesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<IncomeSource[]> {
    const sources = await this.prisma.incomeSource.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    return sources.map(this.buildResponse);
  }

  async create(userId: string, dto: CreateIncomeSourceDto): Promise<IncomeSource> {
    const source = await this.prisma.incomeSource.create({
      data: {
        userId,
        name: dto.name,
        emoji: dto.emoji ?? '💰',
        type: dto.type as any,
        amount: dto.amount,
        frequency: (dto.frequency ?? 'monthly') as any,
        goalAmount: dto.goalAmount,
        notes: dto.notes,
      },
    });
    return this.buildResponse(source);
  }

  async update(userId: string, id: string, dto: UpdateIncomeSourceDto): Promise<IncomeSource> {
    const existing = await this.prisma.incomeSource.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Fonte de renda não encontrada');

    const source = await this.prisma.incomeSource.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.emoji !== undefined && { emoji: dto.emoji }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.frequency !== undefined && { frequency: dto.frequency as any }),
        ...(dto.goalAmount !== undefined && { goalAmount: dto.goalAmount }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
    return this.buildResponse(source);
  }

  async delete(userId: string, id: string): Promise<{ success: boolean }> {
    const existing = await this.prisma.incomeSource.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Fonte de renda não encontrada');
    await this.prisma.incomeSource.delete({ where: { id } });
    return { success: true };
  }

  async getSummary(userId: string): Promise<IncomeSummary> {
    const sources = await this.prisma.incomeSource.findMany({
      where: { userId, isActive: true },
    });

    // Normaliza tudo para valor mensal
    const normalize = (s: any) =>
      Math.round(s.amount * (FREQ_MULTIPLIER[s.frequency] ?? 1));

    const totalMonthlyIncome = sources.reduce((sum, s) => sum + normalize(s), 0);
    const totalGoalAmount = sources.reduce((sum, s) => sum + (s.goalAmount ?? 0), 0);
    const progressToGoal =
      totalGoalAmount > 0
        ? Math.round((totalMonthlyIncome / totalGoalAmount) * 100)
        : 0;

    // Agrupa por tipo
    const byTypeMap = new Map<string, number>();
    for (const s of sources) {
      byTypeMap.set(s.type, (byTypeMap.get(s.type) ?? 0) + normalize(s));
    }
    const byType = Array.from(byTypeMap.entries()).map(([type, amount]) => ({
      type: type as IncomeSourceType,
      amount,
      percentage:
        totalMonthlyIncome > 0 ? Math.round((amount / totalMonthlyIncome) * 100) : 0,
    }));

    // Média de expenses últimos 3 meses
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const expAgg = await this.prisma.transaction.aggregate({
      where: { userId, type: 'expense', date: { gte: threeMonthsAgo } },
      _sum: { amount: true },
    });
    const avgMonthlyExpenses = Math.round((expAgg._sum.amount ?? 0) / 3);

    const savingsRate =
      totalMonthlyIncome > 0
        ? Math.round(
            ((totalMonthlyIncome - avgMonthlyExpenses) / totalMonthlyIncome) * 100,
          )
        : 0;

    return {
      totalMonthlyIncome,
      totalGoalAmount,
      progressToGoal,
      byType,
      avgMonthlyExpenses,
      savingsRate,
    };
  }

  private buildResponse(source: any): IncomeSource {
    return {
      id: source.id,
      name: source.name,
      emoji: source.emoji,
      type: source.type as IncomeSourceType,
      amount: source.amount,
      frequency: source.frequency,
      goalAmount: source.goalAmount,
      isActive: source.isActive,
      notes: source.notes,
      createdAt: source.createdAt,
      updatedAt: source.updatedAt,
    };
  }
}
