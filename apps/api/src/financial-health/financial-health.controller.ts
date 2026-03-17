import { Controller, Get } from '@nestjs/common';
import { FinancialHealthService } from './financial-health.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('financial-health')
export class FinancialHealthController {
  constructor(private readonly financialHealthService: FinancialHealthService) {}

  @Get('score')
  getScore(@CurrentUser() user: User) {
    return this.financialHealthService.getScore(user.id);
  }

  @Get('net-worth')
  getNetWorth(@CurrentUser() user: User) {
    return this.financialHealthService.getNetWorth(user.id);
  }
}
