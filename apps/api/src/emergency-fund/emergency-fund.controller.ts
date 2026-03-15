import { Controller, Get, Post } from '@nestjs/common';
import { EmergencyFundService } from './emergency-fund.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('emergency-fund')
export class EmergencyFundController {
  constructor(private readonly emergencyFundService: EmergencyFundService) {}

  @Get()
  getStatus(@CurrentUser() userId: string) {
    return this.emergencyFundService.getStatus(userId);
  }

  @Post('setup')
  setupGoal(@CurrentUser() userId: string) {
    return this.emergencyFundService.setupGoal(userId);
  }
}
