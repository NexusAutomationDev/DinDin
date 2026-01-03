import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma";
import { FirebaseService } from "../firebase";
import { RegisterDeviceDto, UpdatePreferenceDto } from "./dto";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private firebase: FirebaseService
  ) {}

  async registerDevice(userId: string, dto: RegisterDeviceDto) {
    // Upsert: se token já existe, atualiza userId
    const device = await this.prisma.deviceToken.upsert({
      where: { token: dto.token },
      update: { userId, platform: dto.platform },
      create: {
        userId,
        token: dto.token,
        platform: dto.platform,
      },
    });

    // Cria preferências default se não existir
    await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    return device;
  }

  async unregisterDevice(userId: string, token: string) {
    await this.prisma.deviceToken.deleteMany({
      where: { userId, token },
    });
    return { success: true };
  }

  async getPreferences(userId: string) {
    // Retorna preferências ou cria default
    const prefs = await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    return {
      id: prefs.id,
      dailyReminder: prefs.dailyReminder,
      dailyReminderTime: prefs.dailyReminderTime,
      goalAlerts: prefs.goalAlerts,
      streakAlerts: prefs.streakAlerts,
      weeklyReport: prefs.weeklyReport,
    };
  }

  async updatePreferences(userId: string, dto: UpdatePreferenceDto) {
    const prefs = await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: dto,
      create: { userId, ...dto },
    });

    return {
      id: prefs.id,
      dailyReminder: prefs.dailyReminder,
      dailyReminderTime: prefs.dailyReminderTime,
      goalAlerts: prefs.goalAlerts,
      streakAlerts: prefs.streakAlerts,
      weeklyReport: prefs.weeklyReport,
    };
  }

  async sendToUser(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ) {
    const devices = await this.prisma.deviceToken.findMany({
      where: { userId },
    });

    if (devices.length === 0) {
      this.logger.debug(`No devices registered for user ${userId}`);
      return;
    }

    const tokens = devices.map((d) => d.token);
    const response = await this.firebase.sendPushToMultiple(
      tokens,
      title,
      body,
      data
    );

    // Remove tokens inválidos
    if (response) {
      const invalidTokens: string[] = [];
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error?.code === "messaging/registration-token-not-registered") {
          invalidTokens.push(tokens[idx]);
        }
      });

      if (invalidTokens.length > 0) {
        await this.prisma.deviceToken.deleteMany({
          where: { token: { in: invalidTokens } },
        });
        this.logger.log(`Removed ${invalidTokens.length} invalid tokens`);
      }
    }

    return response;
  }

  async getUsersForDailyReminder(time: string) {
    // Busca usuários que:
    // 1. Têm dailyReminder ativo
    // 2. dailyReminderTime == time
    // 3. Não registraram gastos hoje
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const users = await this.prisma.user.findMany({
      where: {
        notificationPreference: {
          dailyReminder: true,
          dailyReminderTime: time,
        },
        deviceTokens: { some: {} },
        OR: [
          { lastActiveDate: null },
          { lastActiveDate: { lt: today } },
        ],
      },
      select: { id: true, name: true },
    });

    return users;
  }

  async getUsersWithStreakAtRisk() {
    // Usuários que têm streak > 0 e não registraram hoje
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const users = await this.prisma.user.findMany({
      where: {
        streak: { gt: 0 },
        notificationPreference: {
          streakAlerts: true,
        },
        deviceTokens: { some: {} },
        OR: [
          { lastActiveDate: null },
          { lastActiveDate: { lt: today } },
        ],
      },
      select: { id: true, name: true, streak: true },
    });

    return users;
  }

  async getUsersForWeeklyReport() {
    const users = await this.prisma.user.findMany({
      where: {
        notificationPreference: {
          weeklyReport: true,
        },
        deviceTokens: { some: {} },
      },
      select: { id: true, name: true },
    });

    return users;
  }

  async getWeeklySummaryForUser(userId: string) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const totals = await this.prisma.transaction.groupBy({
      by: ["type"],
      where: {
        userId,
        date: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
      _count: true,
    });

    const income = totals.find((t) => t.type === "income");
    const expense = totals.find((t) => t.type === "expense");

    return {
      totalIncome: income?._sum.amount ?? 0,
      totalExpense: expense?._sum.amount ?? 0,
      transactionCount: (income?._count ?? 0) + (expense?._count ?? 0),
    };
  }
}
