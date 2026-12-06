// Contrato común para las pasarelas de pago de cada cliente.
// Añadir un proveedor nuevo = implementar PaymentProvider y registrarlo en ./index.ts

export type CheckoutInput = {
  orderId: string;
  amount: number; // en unidades de la moneda (no centavos)
  currency: string;
  description: string;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutResult = { url: string; providerPaymentId: string };

export type WebhookEvent = {
  providerPaymentId: string;
  orderId?: string;
  status: "pending" | "authorized" | "succeeded" | "failed" | "refunded";
  amount?: number;
  currency?: string;
  raw: unknown;
};

export interface PaymentProvider {
  createCheckout(secrets: Record<string, string>, input: CheckoutInput): Promise<CheckoutResult>;
  parseWebhook(secrets: Record<string, string>, rawBody: string, headers: Headers): Promise<WebhookEvent | null>;
}
