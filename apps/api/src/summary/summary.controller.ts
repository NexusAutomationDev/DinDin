import { Controller, Get, Query } from "@nestjs/common";
import { SummaryService } from "./summary.service";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("summary")
export class SummaryController {
  constructor(private summaryService: SummaryService) {}

  @Get("daily")
  async getDailySummary(
    @CurrentUser() user: User,
    @Query("date") date?: string
  ) {
    return this.summaryService.getDailySummary(user.id, date);
  }

  @Get("monthly")
  async getMonthlySummary(
    @CurrentUser() user: User,
    @Query("month") month?: string
  ) {
    return this.summaryService.getMonthlySummary(user.id, month);
  }

  @Get("balance")
  async getBalance(@CurrentUser() user: User) {
    return this.summaryService.getBalance(user.id);
  }

  @Get("expensive-day")
  async getExpensiveDayAnalysis(
    @CurrentUser() user: User,
    @Query("month") month?: string
  ) {
    return this.summaryService.getExpensiveDayAnalysis(user.id, month);
  }
}
