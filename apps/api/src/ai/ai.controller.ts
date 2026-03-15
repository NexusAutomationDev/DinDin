import {
  Body,
  Controller,
  Get,
  Headers,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AiService } from './ai.service';
import { SendMessageDto } from './dto/send-message.dto';
import { WebhookMessageDto } from './dto/webhook-message.dto';
import { QueryMessagesDto } from './dto/query-messages.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { User } from '@dindin/shared';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('messages')
  getMessages(@CurrentUser() user: User, @Query() query: QueryMessagesDto) {
    return this.aiService.getMessages(user.id, query);
  }

  @Post('messages')
  sendMessage(@CurrentUser() user: User, @Body() dto: SendMessageDto) {
    return this.aiService.sendMessage(user.id, dto);
  }

  // GET /ai/messages/unread - retorna contagem de mensagens nao lidas
  @Get('messages/unread')
  getUnreadCount(@CurrentUser() user: User) {
    return this.aiService.getUnreadCount(user.id);
  }

  // PATCH /ai/messages/read - marca todas como lidas
  @Patch('messages/read')
  markAllRead(@CurrentUser() user: User) {
    return this.aiService.markAllRead(user.id);
  }

  // POST /ai/webhook/message - chamado pelo n8n para salvar resposta da IA
  // Rota publica, validacao feita via x-webhook-secret header
  @Public()
  @Post('webhook/message')
  handleWebhookCallback(
    @Headers('x-webhook-secret') secret: string | undefined,
    @Body() dto: WebhookMessageDto,
  ) {
    return this.aiService.handleWebhookCallback(secret, dto);
  }
}
