import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { IncomeSourcesService } from './income-sources.service';
import { CreateIncomeSourceDto } from './dto/create-income-source.dto';
import { UpdateIncomeSourceDto } from './dto/update-income-source.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('income-sources')
export class IncomeSourcesController {
  constructor(private readonly incomeSourcesService: IncomeSourcesService) {}

  // Rota fixa ANTES de /:id
  @Get('summary')
  getSummary(@CurrentUser() user: User) {
    return this.incomeSourcesService.getSummary(user.id);
  }

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.incomeSourcesService.findAll(user.id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateIncomeSourceDto) {
    return this.incomeSourcesService.create(user.id, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateIncomeSourceDto,
  ) {
    return this.incomeSourcesService.update(user.id, id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.incomeSourcesService.delete(user.id, id);
  }
}
