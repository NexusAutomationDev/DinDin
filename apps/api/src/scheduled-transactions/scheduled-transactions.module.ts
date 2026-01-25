import { Module } from "@nestjs/common";
import { ScheduledTransactionsController } from "./scheduled-transactions.controller";
import { ScheduledTransactionsService } from "./scheduled-transactions.service";
import { ScheduledTransactionsScheduler } from "./scheduled-transactions.scheduler";
import { PrismaModule } from "../prisma";

@Module({
  imports: [PrismaModule],
  controllers: [ScheduledTransactionsController],
  providers: [ScheduledTransactionsService, ScheduledTransactionsScheduler],
  exports: [ScheduledTransactionsService],
})
export class ScheduledTransactionsModule {}
