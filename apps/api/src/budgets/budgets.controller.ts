import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { BudgetsService } from './budgets.service';
import { UpsertBudgetDto } from './dto/upsert-budget.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.budgetsService.findAll(user.id);
  }

  // GET /budgets/summary DEVE vir antes de DELETE /budgets/:id
  // para o NestJS nao tratar "summary" como um :id
  @Get('summary')
  getSummary(@CurrentUser() user: User, @Query('month') month?: string) {
    return this.budgetsService.getSummary(user.id, month);
  }

  @Post()
  upsert(@CurrentUser() user: User, @Body() dto: UpsertBudgetDto) {
    return this.budgetsService.upsert(user.id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.budgetsService.delete(user.id, id);
  }
}
