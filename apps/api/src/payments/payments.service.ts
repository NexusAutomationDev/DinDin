import {
  Injectable,
  NotFoundException,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma";
import { MercadoPagoService } from "./mercadopago.service";
import { MpWebhookPayload } from "./dto/mp-webhook.dto";

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private mp: MercadoPagoService,
    private config: ConfigService,
  ) {}

  /** Lista os planos ativos disponíveis */
  async getPlans() {
    return this.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    });
  }

  /** Retorna a assinatura ativa do usuário, se houver */
  async getSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      include: { plan: true },
    });

    return subscription ?? null;
  }

  /**
   * Cria uma preferência de pagamento no Checkout Pro do MP.
   * Retorna o init_point (URL de pagamento) para redirecionar o usuário.
   */
  async createCheckout(
    userId: string,
    planId: string,
    userEmail: string,
  ): Promise<{ initPoint: string; sandboxInitPoint: string }> {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });

    if (!plan || !plan.isActive) {
      throw new NotFoundException("Plano não encontrado ou inativo");
    }

    const apiUrl = this.config.get<string>(
      "NEXT_PUBLIC_API_URL",
      "http://localhost:3001",
    );
    const notificationUrl = `${apiUrl}/api/payments/webhook`;

    const result = await this.mp.createPreference({
      title: plan.name,
      unitPrice: plan.price,
      quantity: 1,
      payerEmail: userEmail,
      externalReference: `${userId}:${planId}`,
      notificationUrl,
    });

    return {
      initPoint: result.initPoint,
      sandboxInitPoint: result.sandboxInitPoint,
    };
  }

  /**
   * Processa notificações recebidas do webhook do MP.
   * Valida a assinatura HMAC antes de processar.
   */
  async handleWebhook(
    payload: MpWebhookPayload,
    xSignature: string,
    xRequestId: string,
  ): Promise<void> {
    const isValid = this.mp.validateWebhookSignature(
      xSignature,
      xRequestId,
      payload.data?.id ?? "",
    );

    if (!isValid) {
      throw new UnauthorizedException("Assinatura do webhook inválida");
    }

    this.logger.log(
      `Webhook MP recebido: type=${payload.type} action=${payload.action} id=${payload.data?.id}`,
    );

    if (payload.type === "payment") {
      await this.handlePaymentEvent(payload.data.id);
    } else if (payload.type === "subscription_preapproval") {
      await this.handleSubscriptionEvent(payload.data.id);
    }
  }

  /** Processa evento de pagamento do MP */
  private async handlePaymentEvent(mpPaymentId: string): Promise<void> {
    try {
      const mpPayment = await this.mp.getPayment(mpPaymentId);

      // external_reference = "userId:planId"
      const [userId, planId] = (mpPayment.externalReference ?? ":").split(":");
      if (!userId || !planId) {
        this.logger.warn(
          `Webhook: external_reference inválido para pagamento ${mpPaymentId}`,
        );
        return;
      }

      const statusMap: Record<string, string> = {
        pending: "pending",
        approved: "approved",
        rejected: "rejected",
        cancelled: "cancelled",
        refunded: "refunded",
      };
      const status = statusMap[mpPayment.status] ?? "pending";

      // Upsert do Payment
      await this.prisma.payment.upsert({
        where: { mpPaymentId },
        update: {
          status: status as any,
          statusDetail: mpPayment.statusDetail,
          paidAt: mpPayment.paidAt,
        },
        create: {
          mpPaymentId,
          userId,
          amount: mpPayment.amount,
          status: status as any,
          statusDetail: mpPayment.statusDetail,
          paidAt: mpPayment.paidAt,
        },
      });

      // Se aprovado, garante que a subscription está ativa
      if (status === "approved") {
        const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
        if (plan) {
          await this.prisma.subscription.upsert({
            where: { userId },
            update: { status: "authorized", planId },
            create: {
              userId,
              planId,
              status: "authorized",
            },
          });

          // Vincula o payment à subscription
          const subscription = await this.prisma.subscription.findUnique({
            where: { userId },
          });
          if (subscription) {
            await this.prisma.payment.update({
              where: { mpPaymentId },
              data: { subscriptionId: subscription.id },
            });
          }
        }
      }

      this.logger.log(`Payment ${mpPaymentId} processado: status=${status}`);
    } catch (err) {
      this.logger.error(`Erro ao processar payment ${mpPaymentId}`, err);
    }
  }

  /** Processa evento de assinatura (preapproval) do MP */
  private async handleSubscriptionEvent(mpSubscriptionId: string): Promise<void> {
    try {
      const mpSub = await this.mp.getSubscription(mpSubscriptionId);

      const statusMap: Record<string, string> = {
        authorized: "authorized",
        paused: "paused",
        cancelled: "cancelled",
        pending: "pending",
      };
      const status = statusMap[mpSub.status] ?? "pending";

      await this.prisma.subscription.updateMany({
        where: { mpSubscriptionId },
        data: { status: status as any },
      });

      this.logger.log(
        `Subscription ${mpSubscriptionId} atualizada: status=${status}`,
      );
    } catch (err) {
      this.logger.error(
        `Erro ao processar subscription ${mpSubscriptionId}`,
        err,
      );
    }
  }
}
