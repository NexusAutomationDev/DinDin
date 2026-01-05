import { Controller, Get, Query } from "@nestjs/common";
import { SummaryService } from "./summary.service";
import { CurrentUser } from "../auth";
import { User } from "../prisma";
import { QueryDateDto, QueryMonthDto, QueryMonthsDto, QueryDaysDto } from "./dto";

@Controller("summary")
export class SummaryController {
  constructor(private summaryService: SummaryService) {}

  @Get("daily")
  async getDailySummary(
    @CurrentUser() user: User,
    @Query() query: QueryDateDto
  ) {
    return this.summaryService.getDailySummary(user.id, query.date);
  }

  @Get("monthly")
  async getMonthlySummary(
    @CurrentUser() user: User,
    @Query() query: QueryMonthDto
  ) {
    return this.summaryService.getMonthlySummary(user.id, query.month);
  }

  @Get("balance")
  async getBalance(@CurrentUser() user: User) {
    return this.summaryService.getBalance(user.id);
  }

  @Get("expensive-day")
  async getExpensiveDayAnalysis(
    @CurrentUser() user: User,
    @Query() query: QueryMonthDto
  ) {
    return this.summaryService.getExpensiveDayAnalysis(user.id, query.month);
  }

  @Get("comparison")
  async getMonthlyComparison(
    @CurrentUser() user: User,
    @Query() query: QueryMonthsDto
  ) {
    return this.summaryService.getMonthlyComparison(
      user.id,
      query.months ?? 6
    );
  }

  @Get("trend")
  async getSpendingTrend(
    @CurrentUser() user: User,
    @Query() query: QueryDaysDto
  ) {
    return this.summaryService.getSpendingTrend(
      user.id,
      query.days ?? 30
    );
  }

  @Get("forecast")
  async getSpendingForecast(@CurrentUser() user: User) {
    return this.summaryService.getSpendingForecast(user.id);
  }
}
