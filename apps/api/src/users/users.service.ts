import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma";
import { CryptoService } from "../crypto";
import { UpdateUserDto } from "./dto";
import { StreakInfo } from "@dindin/shared";

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private cryptoService: CryptoService
  ) {}

  async findById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return null;

    return this.buildUserResponse(user);
  }

  async update(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });

    return this.buildUserResponse(user);
  }

  async getStreak(userId: string): Promise<StreakInfo> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
        isActiveToday: false,
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isActiveToday = user.lastActiveDate
      ? new Date(user.lastActiveDate).toDateString() === today.toDateString()
      : false;

    return {
      currentStreak: user.streak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate
        ? user.lastActiveDate.toISOString().split("T")[0]
        : "",
      isActiveToday,
    };
  }

  async updateStreak(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = user.streak;

    if (user.lastActiveDate) {
      const lastActive = new Date(user.lastActiveDate);
      lastActive.setHours(0, 0, 0, 0);

      if (lastActive.getTime() === today.getTime()) {
        // Ja ativo hoje, nao faz nada
        return;
      } else if (lastActive.getTime() === yesterday.getTime()) {
        // Ativo ontem, incrementa streak
        newStreak++;
      } else {
        // Mais de um dia sem atividade, reseta streak
        newStreak = 1;
      }
    } else {
      // Primeira atividade
      newStreak = 1;
    }

    const longestStreak = Math.max(user.longestStreak, newStreak);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        streak: newStreak,
        longestStreak,
        lastActiveDate: today,
      },
    });
  }

  async requestDeletion(userId: string) {
    // Agendar exclusao para 30 dias
    const scheduledDeletionAt = new Date();
    scheduledDeletionAt.setDate(scheduledDeletionAt.getDate() + 30);

    await this.prisma.user.update({
      where: { id: userId },
      data: { scheduledDeletionAt },
    });

    return {
      success: true,
      scheduledDeletionAt: scheduledDeletionAt.toISOString(),
    };
  }

  async cancelDeletion(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { scheduledDeletionAt: null },
    });

    return { success: true };
  }

  async completeOnboarding(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { hasCompletedOnboarding: true },
    });

    return { success: true };
  }

  async resetOnboarding(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { hasCompletedOnboarding: false },
    });

    return { success: true };
  }

  private buildUserResponse(user: {
    id: string;
    email?: string | null;
    emailEncrypted?: string | null;
    name: string;
    avatarUrl: string | null;
    streak: number;
    lastActiveDate: Date | null;
    hasCompletedOnboarding: boolean;
    scheduledDeletionAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    // Descriptografa o email (ou usa o campo antigo durante migracao)
    let email: string;
    if (user.emailEncrypted) {
      email = this.cryptoService.decrypt(user.emailEncrypted);
    } else if (user.email) {
      email = user.email;
    } else {
      email = "";
    }

    return {
      id: user.id,
      email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      streak: user.streak,
      lastActiveDate: user.lastActiveDate?.toISOString().split("T")[0],
      hasCompletedOnboarding: user.hasCompletedOnboarding,
      scheduledDeletionAt: user.scheduledDeletionAt?.toISOString() || null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
