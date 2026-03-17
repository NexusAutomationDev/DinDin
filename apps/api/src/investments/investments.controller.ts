import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { InvestmentsService } from './investments.service';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';
import { CreateInvestmentEntryDto } from './dto/create-entry.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('investments')
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  // IMPORTANTE: rotas fixas antes de /:id
  @Get('summary')
  getSummary(@CurrentUser() user: User) {
    return this.investmentsService.getSummary(user.id);
  }

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.investmentsService.findAll(user.id);
  }

  @Get(':id')
  findById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.investmentsService.findById(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateInvestmentDto) {
    return this.investmentsService.create(user.id, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateInvestmentDto,
  ) {
    return this.investmentsService.update(user.id, id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.investmentsService.delete(user.id, id);
  }

  @Post(':id/entries')
  addEntry(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreateInvestmentEntryDto,
  ) {
    return this.investmentsService.addEntry(user.id, id, dto);
  }
}
