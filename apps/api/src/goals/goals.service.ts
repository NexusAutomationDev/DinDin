import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService, GoalType as PrismaGoalType, Prisma } from "../prisma";
import { BadgesService } from "../badges";
import { CreateGoalDto, UpdateGoalDto } from "./dto";
import { Goal, GoalType } from "@dindin/shared";

@Injectable()
export class GoalsService {
  constructor(
    private prisma: PrismaService,
    private badgesService: BadgesService
  ) {}

  async findAll(userId: string): Promise<Goal[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      orderBy: [{ isCompleted: "asc" }, { deadline: "asc" }],
    });

    return goals.map(this.buildGoalResponse);
  }

  async findById(userId: string, id: string): Promise<Goal> {
    const goal = await this.prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException("Meta nao encontrada");
    }

    return this.buildGoalResponse(goal);
  }

  async create(userId: string, dto: CreateGoalDto): Promise<Goal> {
    const goal = await this.prisma.goal.create({
      data: {
        title: dto.title,
        emoji: dto.emoji,
        targetAmount: dto.targetAmount,
        deadline: new Date(dto.deadline),
        type: dto.type as PrismaGoalType,
        userId,
      },
    });

    return this.buildGoalResponse(goal);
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
    if (dto.currentAmount !== undefined) updateData.currentAmount = dto.currentAmount;
    if (dto.deadline) updateData.deadline = new Date(dto.deadline);
    if (dto.type) updateData.type = dto.type as PrismaGoalType;
    if (dto.isCompleted !== undefined) updateData.isCompleted = dto.isCompleted;

    // Auto-complete if currentAmount >= targetAmount
    if (dto.currentAmount !== undefined && existing.targetAmount) {
      if (dto.currentAmount >= existing.targetAmount) {
        updateData.isCompleted = true;
      }
    }

    const goal = await this.prisma.goal.update({
      where: { id },
      data: updateData,
    });

    // Check for badge if goal was just completed
    if (goal.isCompleted && !existing.isCompleted) {
      await this.badgesService.checkAndUnlockBadges(userId);
    }

    return this.buildGoalResponse(goal);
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

  private buildGoalResponse(goal: {
    id: string;
    title: string;
    emoji: string;
    targetAmount: number;
    currentAmount: number;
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
      deadline: goal.deadline.toISOString().split("T")[0],
      type: goal.type as GoalType,
      isCompleted: goal.isCompleted,
      createdAt: goal.createdAt,
    };
  }
}
