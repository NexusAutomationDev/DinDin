import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { FileInterceptor } from '@nestjs/platform-express';
import { AiService } from './ai.service';
import { SendMessageDto } from './dto/send-message.dto';
import { QueryMessagesDto } from './dto/query-messages.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '@dindin/shared';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('messages')
  getMessages(@CurrentUser() user: User, @Query() query: QueryMessagesDto) {
    return this.aiService.getMessages(user.id, query);
  }

  @Post('messages')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 20 * 1024 * 1024 } }))
  sendMessage(
    @CurrentUser() user: User,
    @Body() dto: SendMessageDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.aiService.sendMessage(user.id, dto, file);
  }

  @Post('messages/stream')
  @SkipThrottle()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 20 * 1024 * 1024 } }))
  async sendMessageStream(
    @CurrentUser() user: User,
    @Body() dto: SendMessageDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Res() res: import('express').Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();
    await this.aiService.sendMessageStream(user.id, dto, file, res);
  }

  @Get('messages/unread')
  getUnreadCount(@CurrentUser() user: User) {
    return this.aiService.getUnreadCount(user.id);
  }

  @Patch('messages/read')
  markAllRead(@CurrentUser() user: User) {
    return this.aiService.markAllRead(user.id);
  }

  @Patch('messages/archive')
  archiveMessages(@CurrentUser() user: User) {
    return this.aiService.archiveMessages(user.id);
  }

  @Delete('memory')
  clearMemory(@CurrentUser() user: User) {
    return this.aiService.clearMemory(user.id);
  }
}
