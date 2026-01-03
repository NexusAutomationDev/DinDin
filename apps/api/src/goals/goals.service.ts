import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService, GoalType as PrismaGoalType, Prisma } from "../prisma";
import { BadgesService } from "../badges";
import { NotificationsService } from "../notifications/notifications.service";
import { CreateGoalDto, UpdateGoalDto } from "./dto";
import { Goal, GoalType } from "@dindin/shared";

@Injectable()
export class GoalsService {
  constructor(
    private prisma: PrismaService,
    private badgesService: BadgesService,
    private notificationsService: NotificationsService
  ) {}

  // Calcula o saldo do usuario (entradas - saidas)
  private async getUserBalance(userId: string): Promise<number> {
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

    return totalIncome - totalExpense;
  }

  // Calcula o currentAmount de uma meta baseado no saldo
  private calculateCurrentAmount(
    balance: number,
    percentage: number,
    targetAmount: number
  ): number {
    if (balance <= 0) return 0;
    const allocated = Math.floor((balance * percentage) / 100);
    return Math.min(allocated, targetAmount);
  }

  async findAll(userId: string): Promise<Goal[]> {
    const [goals, balance] = await Promise.all([
      this.prisma.goal.findMany({
        where: { userId },
        orderBy: [{ isCompleted: "asc" }, { deadline: "asc" }],
      }),
      this.getUserBalance(userId),
    ]);

    // Calcula e atualiza progresso de cada meta
    const goalsWithProgress = await Promise.all(
      goals.map(async (goal) => {
        const calculatedAmount = this.calculateCurrentAmount(
          balance,
          goal.percentage,
          goal.targetAmount
        );

        // Verifica se meta foi completada
        const wasCompleted = goal.isCompleted;
        const isNowCompleted = calculatedAmount >= goal.targetAmount;

        // Auto-complete se atingiu a meta
        if (isNowCompleted && !wasCompleted) {
          await this.prisma.goal.update({
            where: { id: goal.id },
            data: { isCompleted: true },
          });
          await this.badgesService.checkAndUnlockBadges(userId);

          // Envia notificação de meta atingida
          await this.sendGoalCompletedNotification(userId, goal.title, goal.emoji);
        }

        return this.buildGoalResponse({
          ...goal,
          currentAmount: calculatedAmount,
          isCompleted: isNowCompleted || wasCompleted,
        });
      })
    );

    return goalsWithProgress;
  }

  async findById(userId: string, id: string): Promise<Goal> {
    const [goal, balance] = await Promise.all([
      this.prisma.goal.findFirst({ where: { id, userId } }),
      this.getUserBalance(userId),
    ]);

    if (!goal) {
      throw new NotFoundException("Meta nao encontrada");
    }

    const calculatedAmount = this.calculateCurrentAmount(
      balance,
      goal.percentage,
      goal.targetAmount
    );

    return this.buildGoalResponse({
      ...goal,
      currentAmount: calculatedAmount,
    });
  }

  async create(userId: string, dto: CreateGoalDto): Promise<Goal> {
    const goal = await this.prisma.goal.create({
      data: {
        title: dto.title,
        emoji: dto.emoji,
        targetAmount: dto.targetAmount,
        percentage: dto.percentage,
        deadline: new Date(dto.deadline),
        type: dto.type as PrismaGoalType,
        userId,
      },
    });

    // Calcula currentAmount baseado no saldo atual
    const balance = await this.getUserBalance(userId);
    const calculatedAmount = this.calculateCurrentAmount(
      balance,
      goal.percentage,
      goal.targetAmount
    );

    return this.buildGoalResponse({
      ...goal,
      currentAmount: calculatedAmount,
    });
  }

  async update(userId: string, id: string, dto: UpdateGoalDto): Promise<Goal> {
    const existing = await this.prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException("Meta nao encontrada");
    }

    const updateData: Prisma.GoalUpdateInput = {};

    if (dto.title) updateData.title = dto.title;
    if (dto.emoji) updateData.emoji = dto.emoji;
    if (dto.targetAmount) updateData.targetAmount = dto.targetAmount;
    if (dto.percentage !== undefined) updateData.percentage = dto.percentage;
    if (dto.deadline) updateData.deadline = new Date(dto.deadline);
    if (dto.type) updateData.type = dto.type as PrismaGoalType;
    if (dto.isCompleted !== undefined) updateData.isCompleted = dto.isCompleted;

    const goal = await this.prisma.goal.update({
      where: { id },
      data: updateData,
    });

    // Calcula currentAmount baseado no saldo atual
    const balance = await this.getUserBalance(userId);
    const targetAmount = dto.targetAmount || existing.targetAmount;
    const percentage = dto.percentage ?? existing.percentage;
    const calculatedAmount = this.calculateCurrentAmount(
      balance,
      percentage,
      targetAmount
    );

    // Auto-complete se atingiu a meta
    const isNowCompleted = calculatedAmount >= targetAmount;
    if (isNowCompleted && !existing.isCompleted) {
      await this.prisma.goal.update({
        where: { id },
        data: { isCompleted: true },
      });
      await this.badgesService.checkAndUnlockBadges(userId);

      // Envia notificação de meta atingida
      await this.sendGoalCompletedNotification(userId, goal.title, goal.emoji);
    }

    return this.buildGoalResponse({
      ...goal,
      currentAmount: calculatedAmount,
      isCompleted: isNowCompleted || goal.isCompleted,
    });
  }

  async delete(userId: string, id: string): Promise<{ success: boolean }> {
    const existing = await this.prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException("Meta nao encontrada");
    }

    await this.prisma.goal.delete({
      where: { id },
    });

    return { success: true };
  }

  private async sendGoalCompletedNotification(
    userId: string,
    goalTitle: string,
    goalEmoji: string
  ): Promise<void> {
    // Verifica se usuario tem alertas de metas ativos
    const prefs = await this.prisma.notificationPreference.findUnique({
      where: { userId },
    });

    if (!prefs?.goalAlerts) return;

    await this.notificationsService.sendToUser(
      userId,
      `${goalEmoji} Meta atingida!`,
      `Parabéns! Você completou a meta "${goalTitle}"`,
      { type: "goal_completed", goalTitle }
    );
  }

  private buildGoalResponse(goal: {
    id: string;
    title: string;
    emoji: string;
    targetAmount: number;
    currentAmount: number;
    percentage: number;
    deadline: Date;
    type: PrismaGoalType;
    isCompleted: boolean;
    createdAt: Date;
  }): Goal {
    return {
      id: goal.id,
      title: goal.title,
      emoji: goal.emoji,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      percentage: goal.percentage,
      deadline: goal.deadline.toISOString().split("T")[0],
      type: goal.type as GoalType,
      isCompleted: goal.isCompleted,
      createdAt: goal.createdAt,
    };
  }
}
