import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Investment, InvestmentSummary, InvestmentType } from '@dindin/shared';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';
import { CreateInvestmentEntryDto } from './dto/create-entry.dto';

@Injectable()
export class InvestmentsService {
  private readonly logger = new Logger(InvestmentsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<Investment[]> {
    const investments = await this.prisma.investment.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    return investments.map(this.buildResponse);
  }

  async findById(userId: string, id: string): Promise<Investment> {
    const investment = await this.prisma.investment.findFirst({
      where: { id, userId },
    });
    if (!investment) throw new NotFoundException('Investimento não encontrado');
    return this.buildResponse(investment);
  }

  async create(userId: string, dto: CreateInvestmentDto): Promise<Investment> {
    const investment = await this.prisma.investment.create({
      data: {
        userId,
        name: dto.name,
        emoji: dto.emoji ?? '📈',
        type: dto.type as any,
        institution: dto.institution,
        initialAmount: dto.initialAmount,
        currentValue: dto.currentValue,
      },
    });
    return this.buildResponse(investment);
  }

  async update(userId: string, id: string, dto: UpdateInvestmentDto): Promise<Investment> {
    const existing = await this.prisma.investment.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Investimento não encontrado');

    const investment = await this.prisma.investment.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.emoji !== undefined && { emoji: dto.emoji }),
        ...(dto.institution !== undefined && { institution: dto.institution }),
        ...(dto.currentValue !== undefined && { currentValue: dto.currentValue }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return this.buildResponse(investment);
  }

  async delete(userId: string, id: string): Promise<{ success: boolean }> {
    const existing = await this.prisma.investment.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Investimento não encontrado');
    await this.prisma.investment.delete({ where: { id } });
    return { success: true };
  }

  async addEntry(userId: string, investmentId: string, dto: CreateInvestmentEntryDto) {
    const investment = await this.prisma.investment.findFirst({
      where: { id: investmentId, userId },
    });
    if (!investment) throw new NotFoundException('Investimento não encontrado');

    const date = dto.date ? new Date(dto.date) : new Date();

    const [entry] = await this.prisma.$transaction([
      this.prisma.investmentEntry.create({
        data: {
          investmentId,
          userId,
          type: dto.type as any,
          amount: dto.amount,
          note: dto.note,
          date,
        },
      }),
      this.prisma.investment.update({
        where: { id: investmentId },
        data: {
          // deposit: aumenta o aportado
          // withdrawal: diminui o aportado e o valor atual
          ...(dto.type === 'deposit' && {
            initialAmount: { increment: dto.amount },
          }),
          ...(dto.type === 'withdrawal' && {
            initialAmount: { decrement: dto.amount },
            currentValue: { decrement: dto.amount },
          }),
          updatedAt: new Date(),
        },
      }),
    ]);

    return {
      id: entry.id,
      investmentId: entry.investmentId,
      type: entry.type as any,
      amount: entry.amount,
      note: entry.note,
      date: entry.date.toISOString().split('T')[0],
    };
  }

  async getSummary(userId: string): Promise<InvestmentSummary> {
    const investments = await this.prisma.investment.findMany({
      where: { userId, isActive: true },
    });

    const totalInvested = investments.reduce((sum, i) => sum + i.initialAmount, 0);
    const totalCurrentValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
    const totalGain = totalCurrentValue - totalInvested;
    const gainPercentage =
      totalInvested > 0 ? Math.round((totalGain / totalInvested) * 10000) / 100 : 0;

    // Agrupar por tipo
    const byTypeMap = new Map<string, number>();
    for (const inv of investments) {
      byTypeMap.set(inv.type, (byTypeMap.get(inv.type) ?? 0) + inv.currentValue);
    }

    const byType = Array.from(byTypeMap.entries()).map(([type, amount]) => ({
      type: type as InvestmentType,
      amount,
      percentage:
        totalCurrentValue > 0
          ? Math.round((amount / totalCurrentValue) * 100)
          : 0,
    }));

    return { totalInvested, totalCurrentValue, totalGain, gainPercentage, byType };
  }

  private buildResponse(investment: any): Investment {
    return {
      id: investment.id,
      name: investment.name,
      emoji: investment.emoji,
      type: investment.type as InvestmentType,
      institution: investment.institution,
      initialAmount: investment.initialAmount,
      currentValue: investment.currentValue,
      gainAmount: investment.currentValue - investment.initialAmount,
      gainPercentage:
        investment.initialAmount > 0
          ? Math.round(
              ((investment.currentValue - investment.initialAmount) /
                investment.initialAmount) *
                10000,
            ) / 100
          : 0,
      isActive: investment.isActive,
      createdAt: investment.createdAt,
      updatedAt: investment.updatedAt,
    };
  }
}
