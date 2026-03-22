// Payload recebido nos webhooks do Mercado Pago
// Ref: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
export interface MpWebhookPayload {
  id: string;
  live_mode: boolean;
  type: string; // "payment", "subscription_preapproval", etc.
  date_created: string;
  user_id: string;
  api_version: string;
  action: string; // "payment.created", "payment.updated", etc.
  data: {
    id: string; // ID do recurso (pagamento, assinatura, etc.)
  };
}
