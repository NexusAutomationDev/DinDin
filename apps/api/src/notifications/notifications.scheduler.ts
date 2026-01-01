import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { NotificationsService } from "./notifications.service";

@Injectable()
export class NotificationsScheduler {
  private readonly logger = new Logger(NotificationsScheduler.name);

  constructor(private notificationsService: NotificationsService) {}

  // Roda a cada hora, nos minutos :00
  @Cron("0 * * * *")
  async handleDailyReminders() {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:00`;

    this.logger.log(`Checking daily reminders for ${currentTime}`);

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
  }

  // Roda às 21:00 - alerta de streak em risco
  @Cron("0 21 * * *")
  async handleStreakAlerts() {
    this.logger.log("Checking streak alerts");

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
  }

  // Roda todo domingo às 10:00 - relatório semanal
  @Cron("0 10 * * 0")
  async handleWeeklyReport() {
    this.logger.log("Weekly report job - to be implemented");
    // TODO: Implementar relatório semanal
  }
}
