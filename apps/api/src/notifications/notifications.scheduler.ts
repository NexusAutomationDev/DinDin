import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { NotificationsService } from "./notifications.service";

const TZ = process.env.TZ || "America/Sao_Paulo";

@Injectable()
export class NotificationsScheduler {
  private readonly logger = new Logger(NotificationsScheduler.name);

  constructor(private notificationsService: NotificationsService) {}

  // Roda a cada hora, nos minutos :00
  @Cron("0 * * * *", { timeZone: TZ })
  async handleDailyReminders() {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:00`;

    this.logger.log(`Checking daily reminders for ${currentTime}`);

    try {
      const users = await this.notificationsService.getUsersForDailyReminder(
        currentTime
      );

      for (const user of users) {
        await this.notificationsService.sendToUser(
          user.id,
          "Hora de registrar! 📝",
          "Não esqueça de anotar seus gastos de hoje.",
          { type: "daily_reminder" }
        );
      }

      if (users.length > 0) {
        this.logger.log(`Sent daily reminders to ${users.length} users`);
      }
    } catch (error) {
      this.logger.error("Error sending daily reminders", error);
    }
  }

  // Roda às 21:00 - alerta de streak em risco
  @Cron("0 21 * * *", { timeZone: TZ })
  async handleStreakAlerts() {
    this.logger.log("Checking streak alerts");

    try {
      const users = await this.notificationsService.getUsersWithStreakAtRisk();

      for (const user of users) {
        await this.notificationsService.sendToUser(
          user.id,
          `Seu streak de ${user.streak} dias está em risco! 🔥`,
          "Registre algo hoje para não perder sua sequência.",
          { type: "streak_alert" }
        );
      }

      if (users.length > 0) {
        this.logger.log(`Sent streak alerts to ${users.length} users`);
      }
    } catch (error) {
      this.logger.error("Error sending streak alerts", error);
    }
  }

  // Roda todo domingo às 10:00 - relatório semanal
  @Cron("0 10 * * 0", { timeZone: TZ })
  async handleWeeklyReport() {
    this.logger.log("Starting weekly report job");

    try {
      const users = await this.notificationsService.getUsersForWeeklyReport();

      for (const user of users) {
        const summary = await this.notificationsService.getWeeklySummaryForUser(user.id);

        const balance = summary.totalIncome - summary.totalExpense;
        const balanceText = balance >= 0 ? "positivo" : "negativo";
        const balanceFormatted = `R$ ${(Math.abs(balance) / 100).toFixed(2).replace(".", ",")}`;

        await this.notificationsService.sendToUser(
          user.id,
          "Resumo da semana 📊",
          `Saldo ${balanceText}: ${balanceFormatted} (${summary.transactionCount} transações)`,
          { type: "weekly_report" }
        );
      }

      if (users.length > 0) {
        this.logger.log(`Sent weekly reports to ${users.length} users`);
      }
    } catch (error) {
      this.logger.error("Error sending weekly reports", error);
    }
  }
}
