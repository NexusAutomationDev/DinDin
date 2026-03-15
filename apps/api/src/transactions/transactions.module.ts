import { Module } from "@nestjs/common";
import { TransactionsController } from "./transactions.controller";
import { TransactionsService } from "./transactions.service";
import { UsersModule } from "../users";
import { BadgesModule } from "../badges";
import { BudgetsModule } from "../budgets";

@Module({
  imports: [UsersModule, BadgesModule, BudgetsModule],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TransactionsService],
})
export class TransactionsModule {}
