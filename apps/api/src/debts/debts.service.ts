import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDebtDto } from './dto/create-debt.dto';
import { UpdateDebtDto } from './dto/update-debt.dto';
import { PayDebtDto } from './dto/pay-debt.dto';
import { Debt, DebtPayment, DebtPayoffPlan } from '@dindin/shared';

@Injectable()
export class DebtsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<Debt[]> {
    const debts = await this.prisma.debt.findMany({
      where: { userId },
      include: { payments: { orderBy: { paidAt: 'desc' }, take: 5 } },
      orderBy: { createdAt: 'asc' },
    });
    return debts.map(this.buildDebtResponse);
  }

  async findById(userId: string, id: string): Promise<Debt> {
    const debt = await this.prisma.debt.findFirst({
      where: { id, userId },
      include: { payments: { orderBy: { paidAt: 'desc' } } },
    });
    if (!debt) throw new NotFoundException('Dívida não encontrada');
    return this.buildDebtResponse(debt);
  }

  async create(userId: string, dto: CreateDebtDto): Promise<Debt> {
    const debt = await this.prisma.debt.create({
      data: {
        userId,
        name: dto.name,
        emoji: dto.emoji,
        totalAmount: dto.totalAmount,
        currentBalance: dto.currentBalance,
        interestRate: dto.interestRate,
        minimumPayment: dto.minimumPayment,
        creditor: dto.creditor,
        dueDay: dto.dueDay,
        type: dto.type,
      },
      include: { payments: true },
    });
    return this.buildDebtResponse(debt);
  }

  async update(userId: string, id: string, dto: UpdateDebtDto): Promise<Debt> {
    const existing = await this.prisma.debt.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Dívida não encontrada');

    const debt = await this.prisma.debt.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.emoji !== undefined && { emoji: dto.emoji }),
        ...(dto.totalAmount !== undefined && { totalAmount: dto.totalAmount }),
        ...(dto.currentBalance !== undefined && { currentBalance: dto.currentBalance }),
        ...(dto.interestRate !== undefined && { interestRate: dto.interestRate }),
        ...(dto.minimumPayment !== undefined && { minimumPayment: dto.minimumPayment }),
        ...(dto.creditor !== undefined && { creditor: dto.creditor }),
        ...(dto.dueDay !== undefined && { dueDay: dto.dueDay }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: { payments: { orderBy: { paidAt: 'desc' }, take: 5 } },
    });
    return this.buildDebtResponse(debt);
  }

  async delete(userId: string, id: string): Promise<{ success: boolean }> {
    const existing = await this.prisma.debt.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Dívida não encontrada');
    await this.prisma.debt.delete({ where: { id } });
    return { success: true };
  }

  async pay(userId: string, id: string, dto: PayDebtDto): Promise<Debt> {
    const debt = await this.prisma.debt.findFirst({ where: { id, userId } });
    if (!debt) throw new NotFoundException('Dívida não encontrada');

    const paidAt = dto.paidAt ? new Date(dto.paidAt) : new Date();
    const newBalance = Math.max(0, debt.currentBalance - dto.amount);
    const isNowPaid = newBalance === 0;

    await this.prisma.$transaction([
      this.prisma.debtPayment.create({
        data: {
          debtId: id,
          userId,
          amount: dto.amount,
          paidAt,
          note: dto.note,
        },
      }),
      this.prisma.debt.update({
        where: { id },
        data: {
          currentBalance: newBalance,
          ...(isNowPaid && { isActive: false }),
        },
      }),
    ]);

    return this.findById(userId, id);
  }

  async getPayoffPlan(userId: string): Promise<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan }> {
    const debts = await this.prisma.debt.findMany({
      where: { userId, isActive: true },
    });

    const activeDebts = debts.filter((d) => d.currentBalance > 0);

    if (activeDebts.length === 0) {
      const empty: DebtPayoffPlan = {
        method: 'snowball',
        totalMonths: 0,
        totalInterestPaid: 0,
        totalAmountPaid: 0,
        order: [],
      };
      return { snowball: empty, avalanche: { ...empty, method: 'avalanche' } };
    }

    const snowball = this.simulatePayoff(activeDebts, 'snowball');
    const avalanche = this.simulatePayoff(activeDebts, 'avalanche');

    return { snowball, avalanche };
  }

  // Simula o pagamento de todas as dívidas mês a mês
  // method: snowball = menor saldo primeiro | avalanche = maior juros primeiro
  private simulatePayoff(
    rawDebts: Array<{
      id: string;
      name: string;
      currentBalance: number;
      interestRate: number;
      minimumPayment: number;
    }>,
    method: 'snowball' | 'avalanche',
  ): DebtPayoffPlan {
    // Cria cópias mutáveis (centavos)
    const debts = rawDebts.map((d) => ({
      id: d.id,
      name: d.name,
      balance: d.currentBalance,
      rate: d.interestRate,       // % ao mês
      minimum: d.minimumPayment,
    }));

    // Ordena pela estratégia
    const sorted = [...debts].sort((a, b) =>
      method === 'snowball' ? a.balance - b.balance : b.rate - a.rate,
    );

    // Budget mensal total = soma de todos os mínimos
    const totalBudget = debts.reduce((sum, d) => sum + d.minimum, 0);

    let totalInterestPaid = 0;
    let totalAmountPaid = 0;
    let months = 0;
    const payoffOrder: string[] = [];

    // Estado mutável dos saldos durante a simulação
    const state = new Map(sorted.map((d) => [d.id, d.balance]));
    let availableBudget = totalBudget;

    const MAX_MONTHS = 600; // cap de segurança (50 anos)

    while ([...state.values()].some((b) => b > 0) && months < MAX_MONTHS) {
      months++;

      // 1. Aplica juros mensais em cada dívida
      for (const d of sorted) {
        const bal = state.get(d.id)!;
        if (bal <= 0) continue;
        const interest = Math.floor((bal * d.rate) / 100);
        totalInterestPaid += interest;
        state.set(d.id, bal + interest);
      }

      // 2. Paga mínimo em todas as dívidas restantes exceto a target
      let remaining = availableBudget;
      const target = sorted.find((d) => (state.get(d.id) ?? 0) > 0);

      for (const d of sorted) {
        if (d === target) continue;
        const bal = state.get(d.id)!;
        if (bal <= 0) continue;
        const payment = Math.min(d.minimum, bal);
        state.set(d.id, bal - payment);
        totalAmountPaid += payment;
        remaining -= payment;
      }

      // 3. Aplica o restante na dívida target
      if (target) {
        const bal = state.get(target.id)!;
        const payment = Math.min(Math.max(0, remaining), bal);
        const newBal = bal - payment;
        state.set(target.id, newBal);
        totalAmountPaid += payment;

        // Se quitou a target, adiciona ao payoffOrder e libera o mínimo dela
        if (newBal <= 0) {
          payoffOrder.push(target.id);
          availableBudget += target.minimum;
        }
      }
    }

    // Adiciona dívidas que sobraram (edge case do cap)
    for (const d of sorted) {
      if (!payoffOrder.includes(d.id)) payoffOrder.push(d.id);
    }

    return {
      method,
      totalMonths: months,
      totalInterestPaid,
      totalAmountPaid,
      order: payoffOrder,
    };
  }

  private buildDebtResponse(debt: {
    id: string;
    name: string;
    emoji: string;
    totalAmount: number;
    currentBalance: number;
    interestRate: number;
    minimumPayment: number;
    creditor: string | null;
    dueDay: number;
    type: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    payments?: Array<{
      id: string;
      debtId: string;
      amount: number;
      paidAt: Date;
      note: string | null;
      createdAt: Date;
    }>;
  }): Debt {
    return {
      id: debt.id,
      name: debt.name,
      emoji: debt.emoji,
      totalAmount: debt.totalAmount,
      currentBalance: debt.currentBalance,
      interestRate: debt.interestRate,
      minimumPayment: debt.minimumPayment,
      creditor: debt.creditor,
      dueDay: debt.dueDay,
      type: debt.type as Debt['type'],
      isActive: debt.isActive,
      payments: debt.payments?.map((p): DebtPayment => ({
        id: p.id,
        debtId: p.debtId,
        amount: p.amount,
        paidAt: p.paidAt.toISOString().split('T')[0],
        note: p.note,
        createdAt: p.createdAt,
      })),
      createdAt: debt.createdAt,
      updatedAt: debt.updatedAt,
    };
  }
}
