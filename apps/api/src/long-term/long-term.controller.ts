import { Controller, Get, Put, Post, Body } from '@nestjs/common';
import { LongTermService } from './long-term.service';
import { UpsertLongTermPlanDto } from './dto/upsert-plan.dto';
import { CompoundInterestDto } from './dto/compound-interest.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('long-term')
export class LongTermController {
  constructor(private readonly longTermService: LongTermService) {}

  @Get('plan')
  getPlan(@CurrentUser() user: User) {
    return this.longTermService.getPlan(user.id);
  }

  @Put('plan')
  upsertPlan(@CurrentUser() user: User, @Body() dto: UpsertLongTermPlanDto) {
    return this.longTermService.upsertPlan(user.id, dto);
  }

  @Get('retirement')
  getRetirementSimulation(@CurrentUser() user: User) {
    return this.longTermService.getRetirementSimulation(user.id);
  }

  @Get('financial-independence')
  getFISimulation(@CurrentUser() user: User) {
    return this.longTermService.getFISimulation(user.id);
  }

  @Post('compound-interest')
  calcCompoundInterest(@Body() dto: CompoundInterestDto) {
    return this.longTermService.calcCompoundInterest(dto);
  }
}
