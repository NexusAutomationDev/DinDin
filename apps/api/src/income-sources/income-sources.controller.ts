import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { IncomeSourcesService } from './income-sources.service';
import { CreateIncomeSourceDto } from './dto/create-income-source.dto';
import { UpdateIncomeSourceDto } from './dto/update-income-source.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('income-sources')
export class IncomeSourcesController {
  constructor(private readonly incomeSourcesService: IncomeSourcesService) {}

  // Rota fixa ANTES de /:id
  @Get('summary')
  getSummary(@CurrentUser() userId: string) {
    return this.incomeSourcesService.getSummary(userId);
  }

  @Get()
  findAll(@CurrentUser() userId: string) {
    return this.incomeSourcesService.findAll(userId);
  }

  @Post()
  create(@CurrentUser() userId: string, @Body() dto: CreateIncomeSourceDto) {
    return this.incomeSourcesService.create(userId, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateIncomeSourceDto,
  ) {
    return this.incomeSourcesService.update(userId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.incomeSourcesService.delete(userId, id);
  }
}
