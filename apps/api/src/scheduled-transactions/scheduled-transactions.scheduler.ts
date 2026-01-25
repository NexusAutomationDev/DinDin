import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { ScheduledTransactionsService } from "./scheduled-transactions.service";

@Injectable()
export class ScheduledTransactionsScheduler {
  private readonly logger = new Logger(ScheduledTransactionsScheduler.name);

  constructor(private service: ScheduledTransactionsService) {}

  // Roda todo dia as 00:10 (5 min apos recurring)
  @Cron("10 0 * * *")
  async handleDailyGeneration() {
    this.logger.log("Cron job: Iniciando processamento de transacoes agendadas...");

    try {
      const count = await this.service.generateScheduledTransactions();
      this.logger.log(
        `Cron job: Processamento concluido. ${count} transacoes processadas.`
      );
    } catch (error) {
      this.logger.error(
        "Cron job: Erro no processamento de transacoes agendadas",
        error
      );
    }
  }
}
