import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import MercadoPago, {
  Preference,
  PreApproval,
  Payment,
} from "mercadopago";
import * as crypto from "crypto";

@Injectable()
export class MercadoPagoService {
  private readonly logger = new Logger(MercadoPagoService.name);
  private readonly client: MercadoPago;
  private readonly webhookSecret: string;

  constructor(private config: ConfigService) {
    const accessToken = this.config.getOrThrow<string>(
      "MERCADOPAGO_ACCESS_TOKEN",
    );
    this.webhookSecret = this.config.get<string>(
      "MERCADOPAGO_WEBHOOK_SECRET",
      "",
    );

    this.client = new MercadoPago({ accessToken });
  }

  /**
   * Cria uma preferência de pagamento no Checkout Pro.
   * Retorna o init_point (URL de pagamento) e o ID da preferência.
   */
  async createPreference(params: {
    title: string;
    unitPrice: number; // centavos → convertido para reais internamente
    quantity: number;
    payerEmail: string;
    externalReference: string; // userId:planId
    notificationUrl: string;
  }): Promise<{ id: string; initPoint: string; sandboxInitPoint: string }> {
    const preference = new Preference(this.client);

    const successUrl = this.config.get<string>("MERCADOPAGO_SUCCESS_URL", "");
    const failureUrl = this.config.get<string>("MERCADOPAGO_FAILURE_URL", "");
    const pendingUrl = this.config.get<string>("MERCADOPAGO_PENDING_URL", "");

    const response = await preference.create({
      body: {
        items: [
          {
            id: params.externalReference,
            title: params.title,
            quantity: params.quantity,
            unit_price: params.unitPrice / 100, // centavos → reais
            currency_id: "BRL",
          },
        ],
        payer: {
          email: params.payerEmail,
        },
        back_urls: {
          success: successUrl,
          failure: failureUrl,
          pending: pendingUrl,
        },
        auto_return: "approved",
        notification_url: params.notificationUrl,
        external_reference: params.externalReference,
      },
    });

    return {
      id: response.id!,
      initPoint: response.init_point!,
      sandboxInitPoint: response.sandbox_init_point!,
    };
  }

  /**
   * Consulta o status de uma assinatura (preapproval) no MP.
   */
  async getSubscription(mpSubscriptionId: string): Promise<{
    status: string;
    nextPaymentDate?: string;
  }> {
    const preApproval = new PreApproval(this.client);
    const response = await preApproval.get({ id: mpSubscriptionId });

    return {
      status: response.status ?? "unknown",
      nextPaymentDate: response.next_payment_date ?? undefined,
    };
  }

  /**
   * Consulta um pagamento pelo ID no MP.
   */
  async getPayment(mpPaymentId: string | number): Promise<{
    status: string;
    statusDetail: string;
    amount: number; // retorna em reais, convertemos para centavos no service
    paidAt?: Date;
    externalReference?: string;
  }> {
    const payment = new Payment(this.client);
    const response = await payment.get({ id: Number(mpPaymentId) });

    return {
      status: response.status ?? "unknown",
      statusDetail: response.status_detail ?? "",
      amount: Math.round((response.transaction_amount ?? 0) * 100), // reais → centavos
      paidAt: response.date_approved
        ? new Date(response.date_approved)
        : undefined,
      externalReference: response.external_reference ?? undefined,
    };
  }

  /**
   * Valida a assinatura HMAC-SHA256 do webhook do MP.
   * Header x-signature: ts=<timestamp>,v1=<hash>
   */
  validateWebhookSignature(
    xSignature: string,
    xRequestId: string,
    dataId: string,
  ): boolean {
    if (!this.webhookSecret) {
      this.logger.warn(
        "MERCADOPAGO_WEBHOOK_SECRET não configurado — pulando validação",
      );
      return true;
    }

    try {
      // Extrai ts e v1 do header
      const parts = Object.fromEntries(
        xSignature.split(",").map((part) => part.split("=")),
      );
      const ts = parts["ts"];
      const v1 = parts["v1"];

      if (!ts || !v1) return false;

      // Monta a string para o HMAC: id:<dataId>;request-id:<xRequestId>;ts:<ts>;
      const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
      const expected = crypto
        .createHmac("sha256", this.webhookSecret)
        .update(manifest)
        .digest("hex");

      return crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
    } catch (err) {
      this.logger.error("Erro ao validar assinatura do webhook MP", err);
      return false;
    }
  }
}
