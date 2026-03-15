import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService, TransactionType as PrismaTransactionType, Prisma } from "../prisma";
import { UsersService } from "../users";
import { BadgesService } from "../badges";
import { BudgetsService } from "../budgets";
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  QueryTransactionsDto,
} from "./dto";
import { Transaction, TransactionType } from "@dindin/shared";

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private badgesService: BadgesService,
    private budgetsService: BudgetsService,
  ) {}

  async findAll(userId: string, query: QueryTransactionsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TransactionWhereInput = { userId };

    const dateFilter: Prisma.DateTimeFilter = {};
    if (query.startDate) {
      dateFilter.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      dateFilter.lte = new Date(query.endDate);
    }
    if (Object.keys(dateFilter).length > 0) {
      where.date = dateFilter;
    }

    if (query.type) {
      where.type = query.type as PrismaTransactionType;
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      data: transactions.map(this.buildTransactionResponse),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });

    if (!transaction) {
      throw new NotFoundException("Transacao nao encontrada");
    }

    return this.buildTransactionResponse(transaction);
  }

  async create(userId: string, dto: CreateTransactionDto) {
    // Validate category belongs to user or is a default category
    await this.validateCategoryOwnership(dto.categoryId, userId);

    const date = dto.date ? new Date(dto.date) : new Date();

    const transaction = await this.prisma.transaction.create({
      data: {
        type: dto.type as PrismaTransactionType,
        amount: dto.amount,
        description: dto.description,
        categoryId: dto.categoryId,
        date,
        userId,
      },
      include: { category: true },
    });

    // Update user streak
    await this.usersService.updateStreak(userId);

    // Check for new badges
    await this.badgesService.checkAndUnlockBadges(userId);

    // Fire-and-forget: verifica se ultrapassou o orçamento da categoria
    if (dto.type === 'expense') {
      const month = (dto.date ? new Date(dto.date) : new Date())
        .toISOString()
        .slice(0, 7); // YYYY-MM
      this.budgetsService
        .checkAndAlert(userId, dto.categoryId, month)
        .catch((err) => this.logger.warn('Budget alert falhou', err));
    }

    return this.buildTransactionResponse(transaction);
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException("Transacao nao encontrada");
    }

    // Validate category if being updated
    if (dto.categoryId) {
      await this.validateCategoryOwnership(dto.categoryId, userId);
    }

    const updateData: Prisma.TransactionUpdateInput = {};

    if (dto.type) updateData.type = dto.type as PrismaTransactionType;
    if (dto.amount) updateData.amount = dto.amount;
    if (dto.description) updateData.description = dto.description;
    if (dto.categoryId) updateData.category = { connect: { id: dto.categoryId } };
    if (dto.date) updateData.date = new Date(dto.date);

    const transaction = await this.prisma.transaction.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return this.buildTransactionResponse(transaction);
  }

  async delete(userId: string, id: string) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException("Transacao nao encontrada");
    }

    await this.prisma.transaction.delete({
      where: { id },
    });

    return { success: true };
  }

  private async validateCategoryOwnership(categoryId: string, userId: string): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { userId: true, isDefault: true },
    });

    if (!category) {
      throw new BadRequestException("Categoria nao encontrada");
    }

    // Allow if it's a default category (userId is null) or belongs to the user
    if (!category.isDefault && category.userId !== null && category.userId !== userId) {
      throw new BadRequestException("Categoria nao pertence ao usuario");
    }
  }

  private buildTransactionResponse(transaction: {
    id: string;
    type: PrismaTransactionType;
    amount: number;
    description: string;
    categoryId: string;
    category: {
      id: string;
      name: string;
      emoji: string;
      color: string;
      type: PrismaTransactionType;
    };
    date: Date;
    createdAt: Date;
  }): Transaction {
    return {
      id: transaction.id,
      type: transaction.type as TransactionType,
      amount: transaction.amount,
      description: transaction.description,
      categoryId: transaction.categoryId,
      category: {
        id: transaction.category.id,
        name: transaction.category.name,
        emoji: transaction.category.emoji,
        color: transaction.category.color,
        type: transaction.category.type as TransactionType,
      },
      date: transaction.date.toISOString().split("T")[0],
      createdAt: transaction.createdAt,
    };
  }
}
