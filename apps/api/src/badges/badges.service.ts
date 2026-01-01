import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma";
import { NotificationsService } from "../notifications";

// Badge codes
export const BADGE_CODES = {
  FIRST_TRANSACTION: "first_transaction",
  STREAK_7: "streak_7",
  STREAK_30: "streak_30",
  STREAK_100: "streak_100",
  SAVER: "saver",
  GOAL_COMPLETED: "goal_completed",
  ORGANIZER: "organizer",
  VETERAN: "veteran",
} as const;

interface BadgeCheckContext {
  transactionCount?: number;
  currentStreak?: number;
  goalsCompleted?: number;
  monthsActive?: number;
  monthlyBalance?: number;
}

@Injectable()
export class BadgesService {
  private readonly logger = new Logger(BadgesService.name);

  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  async getAllBadges() {
    return this.prisma.badge.findMany({
      orderBy: { createdAt: "asc" },
    });
  }

  async getUserBadges(userId: string) {
    const [allBadges, userBadges] = await Promise.all([
      this.prisma.badge.findMany({ orderBy: { createdAt: "asc" } }),
      this.prisma.userBadge.findMany({
        where: { userId },
        include: { badge: true },
      }),
    ]);

    const unlockedMap = new Map(
      userBadges.map((ub) => [ub.badgeId, ub.unlockedAt])
    );

    return allBadges.map((badge) => ({
      ...badge,
      unlocked: unlockedMap.has(badge.id),
      unlockedAt: unlockedMap.get(badge.id) || null,
    }));
  }

  async checkAndUnlockBadges(userId: string): Promise<string[]> {
    const unlockedBadges: string[] = [];

    // Buscar contexto do usuário
    const [user, transactionCount, goalsCompleted] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.transaction.count({ where: { userId } }),
      this.prisma.goal.count({ where: { userId, isCompleted: true } }),
    ]);

    if (!user) return [];

    const context: BadgeCheckContext = {
      transactionCount,
      currentStreak: user.streak,
      goalsCompleted,
      monthsActive: this.getMonthsActive(user.createdAt),
    };

    // Verificar cada badge
    const badgesToCheck = [
      {
        code: BADGE_CODES.FIRST_TRANSACTION,
        condition: () => context.transactionCount! >= 1,
      },
      {
        code: BADGE_CODES.STREAK_7,
        condition: () => context.currentStreak! >= 7,
      },
      {
        code: BADGE_CODES.STREAK_30,
        condition: () => context.currentStreak! >= 30,
      },
      {
        code: BADGE_CODES.STREAK_100,
        condition: () => context.currentStreak! >= 100,
      },
      {
        code: BADGE_CODES.GOAL_COMPLETED,
        condition: () => context.goalsCompleted! >= 1,
      },
      {
        code: BADGE_CODES.ORGANIZER,
        condition: () => context.transactionCount! >= 50,
      },
      {
        code: BADGE_CODES.VETERAN,
        condition: () => context.monthsActive! >= 6,
      },
    ];

    for (const { code, condition } of badgesToCheck) {
      if (condition()) {
        const unlocked = await this.tryUnlockBadge(userId, code);
        if (unlocked) {
          unlockedBadges.push(code);
        }
      }
    }

    return unlockedBadges;
  }

  async checkSaverBadge(userId: string, monthlyBalance: number) {
    if (monthlyBalance > 0) {
      const unlocked = await this.tryUnlockBadge(userId, BADGE_CODES.SAVER);
      if (unlocked) {
        return BADGE_CODES.SAVER;
      }
    }
    return null;
  }

  private async tryUnlockBadge(
    userId: string,
    badgeCode: string
  ): Promise<boolean> {
    const badge = await this.prisma.badge.findUnique({
      where: { code: badgeCode },
    });

    if (!badge) {
      this.logger.warn(`Badge not found: ${badgeCode}`);
      return false;
    }

    // Verifica se já tem o badge
    const existing = await this.prisma.userBadge.findUnique({
      where: {
        userId_badgeId: { userId, badgeId: badge.id },
      },
    });

    if (existing) return false;

    // Desbloqueia o badge
    await this.prisma.userBadge.create({
      data: { userId, badgeId: badge.id },
    });

    this.logger.log(`User ${userId} unlocked badge: ${badgeCode}`);

    // Envia notificação
    await this.notificationsService.sendToUser(
      userId,
      `Nova conquista: ${badge.emoji} ${badge.name}`,
      badge.description,
      { type: "badge_unlocked", badgeCode }
    );

    return true;
  }

  private getMonthsActive(createdAt: Date): number {
    const now = new Date();
    const months =
      (now.getFullYear() - createdAt.getFullYear()) * 12 +
      (now.getMonth() - createdAt.getMonth());
    return months;
  }
}
