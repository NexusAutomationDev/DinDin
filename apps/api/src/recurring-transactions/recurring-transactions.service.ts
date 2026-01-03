import { Injectable, NotFoundException, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma";
import {
  CreateRecurringTransactionDto,
  UpdateRecurringTransactionDto,
} from "./dto";

@Injectable()
export class RecurringTransactionsService {
  private readonly logger = new Logger(RecurringTransactionsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const data = await this.prisma.recurringTransaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    return { data, total: data.length };
  }

  async findById(userId: string, id: string) {
    const recurring = await this.prisma.recurringTransaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });

    if (!recurring) {
      throw new NotFoundException("Transacao recorrente nao encontrada");
    }

    return recurring;
  }

  async create(userId: string, dto: CreateRecurringTransactionDto) {
    const startDate = dto.startDate ? new Date(dto.startDate) : new Date();

    const recurring = await this.prisma.recurringTransaction.create({
      data: {
        type: dto.type,
        amount: dto.amount,
        description: dto.description,
        categoryId: dto.categoryId,
        dayOfMonth: dto.dayOfMonth,
        userId,
        startDate,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
      include: { category: true },
    });

    // Verifica se deve gerar transacao para este mes
    await this.generateIfNeeded(recurring);

    return recurring;
  }

  async update(userId: string, id: string, dto: UpdateRecurringTransactionDto) {
    await this.findById(userId, id);

    return this.prisma.recurringTransaction.update({
      where: { id },
      data: {
        amount: dto.amount,
        description: dto.description,
        categoryId: dto.categoryId,
        dayOfMonth: dto.dayOfMonth,
        status: dto.status,
        endDate: dto.endDate === null ? null : dto.endDate ? new Date(dto.endDate) : undefined,
      },
      include: { category: true },
    });
  }

  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    await this.prisma.recurringTransaction.delete({ where: { id } });
    return { success: true };
  }

  async pause(userId: string, id: string) {
    await this.findById(userId, id);
    return this.prisma.recurringTransaction.update({
      where: { id },
      data: { status: "paused" },
      include: { category: true },
    });
  }

  async resume(userId: string, id: string) {
    await this.findById(userId, id);
    return this.prisma.recurringTransaction.update({
      where: { id },
      data: { status: "active" },
      include: { category: true },
    });
  }

  async generateTransactionsForUser(userId: string): Promise<number> {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();

    const recurring = await this.prisma.recurringTransaction.findMany({
      where: {
        userId,
        status: "active",
        startDate: { lte: today },
        OR: [{ endDate: null }, { endDate: { gte: today } }],
      },
    });

    let generated = 0;

    for (const rec of recurring) {
      // Verifica se ja gerou este mes
      if (rec.lastGeneratedAt) {
        const lastGenDate = new Date(rec.lastGeneratedAt);
        if (
          lastGenDate.getFullYear() === currentYear &&
          lastGenDate.getMonth() === currentMonth
        ) {
          continue;
        }
      }

      // Verifica se o dia ja passou este mes
      if (rec.dayOfMonth > currentDay) {
        continue;
      }

      // Calcula a data da transacao
      const transactionDate = this.calculateTransactionDate(
        rec.dayOfMonth,
        currentYear,
        currentMonth
      );

      // Cria a transacao
      await this.prisma.transaction.create({
        data: {
          type: rec.type,
          amount: rec.amount,
          description: rec.description,
          categoryId: rec.categoryId,
          date: transactionDate,
          userId,
          recurringTransactionId: rec.id,
        },
      });

      // Atualiza lastGeneratedAt
      await this.prisma.recurringTransaction.update({
        where: { id: rec.id },
        data: { lastGeneratedAt: today },
      });

      generated++;
      this.logger.log(
        `Transacao gerada para recorrente ${rec.id}: ${rec.description}`
      );
    }

    return generated;
  }

  async generateAllPendingTransactions(): Promise<number> {
    this.logger.log("Iniciando geracao de transacoes recorrentes...");

    const usersWithRecurring = await this.prisma.recurringTransaction.findMany({
      where: { status: "active" },
      select: { userId: true },
      distinct: ["userId"],
    });

    let totalGenerated = 0;

    for (const { userId } of usersWithRecurring) {
      const generated = await this.generateTransactionsForUser(userId);
      totalGenerated += generated;
    }

    this.logger.log(`Geracao concluida. Total: ${totalGenerated} transacoes`);
    return totalGenerated;
  }

  private async generateIfNeeded(recurring: {
    id: string;
    userId: string;
    dayOfMonth: number;
    type: "income" | "expense";
    amount: number;
    description: string;
    categoryId: string;
    startDate: Date;
    lastGeneratedAt: Date | null;
  }): Promise<void> {
    const today = new Date();
    const currentDay = today.getDate();

    // Verifica se startDate já passou
    const startDate = new Date(recurring.startDate);
    startDate.setHours(0, 0, 0, 0);
    const todayStart = new Date(today);
    todayStart.setHours(0, 0, 0, 0);

    if (startDate > todayStart) {
      return; // startDate ainda não chegou
    }

    // Se o dia do mes ja passou, gera a transacao
    if (recurring.dayOfMonth <= currentDay && !recurring.lastGeneratedAt) {
      const transactionDate = this.calculateTransactionDate(
        recurring.dayOfMonth,
        today.getFullYear(),
        today.getMonth()
      );

      await this.prisma.transaction.create({
        data: {
          type: recurring.type,
          amount: recurring.amount,
          description: recurring.description,
          categoryId: recurring.categoryId,
          date: transactionDate,
          userId: recurring.userId,
          recurringTransactionId: recurring.id,
        },
      });

      await this.prisma.recurringTransaction.update({
        where: { id: recurring.id },
        data: { lastGeneratedAt: today },
      });

      this.logger.log(
        `Transacao inicial gerada para recorrente ${recurring.id}`
      );
    }
  }

  private calculateTransactionDate(
    dayOfMonth: number,
    year: number,
    month: number
  ): Date {
    const lastDay = new Date(year, month + 1, 0).getDate();
    const day = Math.min(dayOfMonth, lastDay);
    return new Date(year, month, day);
  }
}
