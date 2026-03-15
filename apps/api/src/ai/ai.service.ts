import {
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';
import { WebhookMessageDto } from './dto/webhook-message.dto';
import { QueryMessagesDto } from './dto/query-messages.dto';
import { AiMessage, PaginatedResponse } from '@dindin/shared';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async getMessages(
    userId: string,
    query: QueryMessagesDto,
  ): Promise<PaginatedResponse<AiMessage>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.aiMessage.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.aiMessage.count({ where: { userId } }),
    ]);

    return {
      data: messages.map(this.buildMessageResponse),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async sendMessage(userId: string, dto: SendMessageDto): Promise<AiMessage> {
    // Salva mensagem do usuário
    const message = await this.prisma.aiMessage.create({
      data: {
        userId,
        role: 'user',
        content: dto.content,
        isRead: true,
        trigger: 'user_initiated',
      },
    });

    // Fire-and-forget: chama n8n para gerar resposta
    const webhookUrl = this.configService.get<string>('N8N_WEBHOOK_URL');
    const secret = this.configService.get<string>('N8N_WEBHOOK_SECRET');

    if (webhookUrl) {
      this.httpService.axiosRef
        .post(
          webhookUrl,
          {
            event: 'user_message',
            userId,
            messageId: message.id,
            content: dto.content,
          },
          {
            headers: { 'x-webhook-secret': secret ?? '' },
            timeout: 5000,
          },
        )
        .catch((err) =>
          this.logger.warn('Falha ao chamar n8n para mensagem do usuário', err),
        );
    }

    return this.buildMessageResponse(message);
  }

  async getUnreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.prisma.aiMessage.count({
      where: { userId, role: 'assistant', isRead: false },
    });
    return { count };
  }

  async markAllRead(userId: string): Promise<{ success: boolean }> {
    await this.prisma.aiMessage.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { success: true };
  }

  async handleWebhookCallback(
    secret: string | undefined,
    dto: WebhookMessageDto,
  ): Promise<AiMessage> {
    const expectedSecret = this.configService.get<string>('N8N_WEBHOOK_SECRET');

    if (!expectedSecret || secret !== expectedSecret) {
      throw new UnauthorizedException('Webhook secret inválido');
    }

    const message = await this.prisma.aiMessage.create({
      data: {
        userId: dto.userId,
        role: 'assistant',
        content: dto.content,
        isRead: false,
        trigger: dto.trigger,
        metadata: (dto.metadata ?? undefined) as object | undefined,
      },
    });

    this.logger.log(`Mensagem da IA salva para userId=${dto.userId} trigger=${dto.trigger}`);

    return this.buildMessageResponse(message);
  }

  private buildMessageResponse(message: {
    id: string;
    role: string;
    content: string;
    isRead: boolean;
    trigger: string | null;
    metadata: unknown;
    createdAt: Date;
  }): AiMessage {
    return {
      id: message.id,
      role: message.role as AiMessage['role'],
      content: message.content,
      isRead: message.isRead,
      trigger: message.trigger,
      metadata: message.metadata as Record<string, unknown> | null,
      createdAt: message.createdAt,
    };
  }
}
