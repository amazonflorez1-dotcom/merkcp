import "server-only";
import type { PaymentProvider } from "./types";
import { stripeProvider } from "./stripe";
import { mercadoPagoProvider } from "./mercadopago";
import { wompiProvider } from "./wompi";

export const paymentProviders: Record<string, PaymentProvider> = {
  stripe: stripeProvider,
  mercadopago: mercadoPagoProvider,
  wompi: wompiProvider,
  // paypal: próximamente
};

export function getPaymentProvider(name: string): PaymentProvider {
  const p = paymentProviders[name];
  if (!p) throw new Error(`Pasarela no soportada: ${name}`);
  return p;
}

export * from "./types";
