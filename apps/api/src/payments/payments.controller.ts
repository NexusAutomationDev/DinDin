import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Request,
} from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { CreateCheckoutDto } from "./dto/create-checkout.dto";
import { MpWebhookPayload } from "./dto/mp-webhook.dto";
import { Public } from "../auth/public.decorator";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /** Lista os planos disponíveis */
  @Get("plans")
  getPlans() {
    return this.paymentsService.getPlans();
  }

  /** Retorna a assinatura atual do usuário autenticado */
  @Get("subscription")
  getSubscription(@Request() req: any) {
    return this.paymentsService.getSubscription(req.user.id);
  }

  /**
   * Cria uma preferência de pagamento no Checkout Pro do MP.
   * Retorna o init_point para redirecionar o usuário ao checkout.
   */
  @Post("checkout")
  createCheckout(@Request() req: any, @Body() dto: CreateCheckoutDto) {
    return this.paymentsService.createCheckout(
      req.user.id,
      dto.planId,
      req.user.email,
    );
  }

  /**
   * Webhook do Mercado Pago — público, sem JWT.
   * Valida a assinatura HMAC antes de processar.
   */
  @Public()
  @Post("webhook")
  @HttpCode(HttpStatus.OK)
  handleWebhook(
    @Body() payload: MpWebhookPayload,
    @Headers("x-signature") xSignature: string,
    @Headers("x-request-id") xRequestId: string,
  ) {
    return this.paymentsService.handleWebhook(
      payload,
      xSignature ?? "",
      xRequestId ?? "",
    );
  }
}
