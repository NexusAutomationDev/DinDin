import { Controller, Get, Post } from '@nestjs/common';
import { EmergencyFundService } from './emergency-fund.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('emergency-fund')
export class EmergencyFundController {
  constructor(private readonly emergencyFundService: EmergencyFundService) {}

  @Get()
  getStatus(@CurrentUser() user: User) {
    return this.emergencyFundService.getStatus(user.id);
  }

  @Post('setup')
  setupGoal(@CurrentUser() user: User) {
    return this.emergencyFundService.setupGoal(user.id);
  }
}
