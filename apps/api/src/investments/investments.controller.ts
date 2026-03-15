import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { InvestmentsService } from './investments.service';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';
import { CreateInvestmentEntryDto } from './dto/create-entry.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('investments')
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  // IMPORTANTE: rotas fixas antes de /:id
  @Get('summary')
  getSummary(@CurrentUser() userId: string) {
    return this.investmentsService.getSummary(userId);
  }

  @Get()
  findAll(@CurrentUser() userId: string) {
    return this.investmentsService.findAll(userId);
  }

  @Get(':id')
  findById(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.investmentsService.findById(userId, id);
  }

  @Post()
  create(@CurrentUser() userId: string, @Body() dto: CreateInvestmentDto) {
    return this.investmentsService.create(userId, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateInvestmentDto,
  ) {
    return this.investmentsService.update(userId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.investmentsService.delete(userId, id);
  }

  @Post(':id/entries')
  addEntry(
    @CurrentUser() userId: string,
    @Param('id') id: string,
    @Body() dto: CreateInvestmentEntryDto,
  ) {
    return this.investmentsService.addEntry(userId, id, dto);
  }
}
