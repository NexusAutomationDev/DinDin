import { Module } from "@nestjs/common";
import { RecurringTransactionsController } from "./recurring-transactions.controller";
import { RecurringTransactionsService } from "./recurring-transactions.service";
import { RecurringTransactionsScheduler } from "./recurring-transactions.scheduler";
import { PrismaModule } from "../prisma";

@Module({
  imports: [PrismaModule],
  controllers: [RecurringTransactionsController],
  providers: [RecurringTransactionsService, RecurringTransactionsScheduler],
  exports: [RecurringTransactionsService],
})
export class RecurringTransactionsModule {}
