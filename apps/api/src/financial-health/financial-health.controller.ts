import { Controller, Get } from '@nestjs/common';
import { FinancialHealthService } from './financial-health.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('financial-health')
export class FinancialHealthController {
  constructor(private readonly financialHealthService: FinancialHealthService) {}

  @Get('score')
  getScore(@CurrentUser() userId: string) {
    return this.financialHealthService.getScore(userId);
  }

  @Get('net-worth')
  getNetWorth(@CurrentUser() userId: string) {
    return this.financialHealthService.getNetWorth(userId);
  }
}
