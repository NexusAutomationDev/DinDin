import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { RecurringTransactionsService } from "./recurring-transactions.service";

@Injectable()
export class RecurringTransactionsScheduler {
  private readonly logger = new Logger(RecurringTransactionsScheduler.name);

  constructor(private service: RecurringTransactionsService) {}

  // Roda todo dia as 00:05
  @Cron("5 0 * * *")
  async handleDailyGeneration() {
    this.logger.log("Cron job: Iniciando geracao diaria de transacoes...");

    try {
      const count = await this.service.generateAllPendingTransactions();
      this.logger.log(`Cron job: Geracao diaria concluida. ${count} transacoes geradas.`);
    } catch (error) {
      this.logger.error("Cron job: Erro na geracao diaria de transacoes", error);
    }
  }
}
