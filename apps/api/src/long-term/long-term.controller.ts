import { Controller, Get, Put, Post, Body } from '@nestjs/common';
import { LongTermService } from './long-term.service';
import { UpsertLongTermPlanDto } from './dto/upsert-plan.dto';
import { CompoundInterestDto } from './dto/compound-interest.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('long-term')
export class LongTermController {
  constructor(private readonly longTermService: LongTermService) {}

  @Get('plan')
  getPlan(@CurrentUser() userId: string) {
    return this.longTermService.getPlan(userId);
  }

  @Put('plan')
  upsertPlan(@CurrentUser() userId: string, @Body() dto: UpsertLongTermPlanDto) {
    return this.longTermService.upsertPlan(userId, dto);
  }

  @Get('retirement')
  getRetirementSimulation(@CurrentUser() userId: string) {
    return this.longTermService.getRetirementSimulation(userId);
  }

  @Get('financial-independence')
  getFISimulation(@CurrentUser() userId: string) {
    return this.longTermService.getFISimulation(userId);
  }

  @Post('compound-interest')
  calcCompoundInterest(@Body() dto: CompoundInterestDto) {
    return this.longTermService.calcCompoundInterest(dto);
  }
}
