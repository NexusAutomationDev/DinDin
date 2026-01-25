import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { PrismaService } from "../prisma";
import {
  CreateScheduledTransactionDto,
  UpdateScheduledTransactionDto,
} from "./dto";

@Injectable()
export class ScheduledTransactionsService {
  private readonly logger = new Logger(ScheduledTransactionsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const data = await this.prisma.scheduledTransaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { scheduledDate: "asc" },
    });

    return { data, total: data.length };
  }

  async findById(userId: string, id: string) {
    const scheduled = await this.prisma.scheduledTransaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });

    if (!scheduled) {
      throw new NotFoundException("Transacao agendada nao encontrada");
    }

    return scheduled;
  }

  async create(userId: string, dto: CreateScheduledTransactionDto) {
    // Valida que a data e futura
    const scheduledDate = new Date(dto.scheduledDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (scheduledDate < today) {
      throw new BadRequestException("A data agendada deve ser hoje ou no futuro");
    }

    const scheduled = await this.prisma.scheduledTransaction.create({
      data: {
        type: dto.type,
        amount: dto.amount,
        description: dto.description,
        categoryId: dto.categoryId,
        userId,
        scheduledDate,
      },
      include: { category: true },
    });

    return scheduled;
  }

  async update(userId: string, id: string, dto: UpdateScheduledTransactionDto) {
    const scheduled = await this.findById(userId, id);

    // So pode editar se ainda estiver pendente
    if (scheduled.status !== "pending") {
      throw new BadRequestException(
        "Nao e possivel editar uma transacao que ja foi processada ou cancelada"
      );
    }

    // Valida nova data se fornecida
    if (dto.scheduledDate) {
      const newDate = new Date(dto.scheduledDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (newDate < today) {
        throw new BadRequestException("A data agendada deve ser hoje ou no futuro");
      }
    }

    return this.prisma.scheduledTransaction.update({
      where: { id },
      data: {
        amount: dto.amount,
        description: dto.description,
        categoryId: dto.categoryId,
        scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : undefined,
      },
      include: { category: true },
    });
  }

  async cancel(userId: string, id: string) {
    const scheduled = await this.findById(userId, id);

    if (scheduled.status !== "pending") {
      throw new BadRequestException(
        "Nao e possivel cancelar uma transacao que ja foi processada ou cancelada"
      );
    }

    return this.prisma.scheduledTransaction.update({
      where: { id },
      data: { status: "cancelled" },
      include: { category: true },
    });
  }

  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    await this.prisma.scheduledTransaction.delete({ where: { id } });
    return { success: true };
  }

  async generateScheduledTransactions(): Promise<number> {
    this.logger.log("Iniciando processamento de transacoes agendadas...");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Busca todas as transacoes agendadas pendentes para hoje ou antes
    const pendingScheduled = await this.prisma.scheduledTransaction.findMany({
      where: {
        status: "pending",
        scheduledDate: { lte: today },
      },
    });

    let processed = 0;

    for (const scheduled of pendingScheduled) {
      try {
        // Cria a transacao real
        const transaction = await this.prisma.transaction.create({
          data: {
            type: scheduled.type,
            amount: scheduled.amount,
            description: scheduled.description,
            categoryId: scheduled.categoryId,
            date: scheduled.scheduledDate,
            userId: scheduled.userId,
          },
        });

        // Atualiza a transacao agendada com status completed e link
        await this.prisma.scheduledTransaction.update({
          where: { id: scheduled.id },
          data: {
            status: "completed",
            transactionId: transaction.id,
          },
        });

        processed++;
        this.logger.log(
          `Transacao agendada ${scheduled.id} processada: ${scheduled.description}`
        );
      } catch (error) {
        this.logger.error(
          `Erro ao processar transacao agendada ${scheduled.id}`,
          error
        );
      }
    }

    this.logger.log(`Processamento concluido. Total: ${processed} transacoes`);
    return processed;
  }
}
