import { Module } from '@nestjs/common';
import { LongTermService } from './long-term.service';
import { LongTermController } from './long-term.controller';

@Module({
  controllers: [LongTermController],
  providers: [LongTermService],
})
export class LongTermModule {}
