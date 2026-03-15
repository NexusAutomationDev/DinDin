import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { DebtsService } from './debts.service';
import { CreateDebtDto } from './dto/create-debt.dto';
import { UpdateDebtDto } from './dto/update-debt.dto';
import { PayDebtDto } from './dto/pay-debt.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('debts')
export class DebtsController {
  constructor(private readonly debtsService: DebtsService) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.debtsService.findAll(user.id);
  }

  // GET /debts/payoff-plan DEVE vir antes de GET /debts/:id
  // para o NestJS nao tratar "payoff-plan" como um :id
  @Get('payoff-plan')
  getPayoffPlan(@CurrentUser() user: User) {
    return this.debtsService.getPayoffPlan(user.id);
  }

  @Get(':id')
  findById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.debtsService.findById(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateDebtDto) {
    return this.debtsService.create(user.id, dto);
  }

  @Put(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: UpdateDebtDto) {
    return this.debtsService.update(user.id, id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.debtsService.delete(user.id, id);
  }

  @Post(':id/pay')
  pay(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: PayDebtDto) {
    return this.debtsService.pay(user.id, id, dto);
  }
}
