import "server-only";
import Stripe from "stripe";
import type { PaymentProvider } from "./types";

const ZERO_DECIMAL = new Set(["JPY", "KRW", "CLP", "VND"]);
const toMinor = (amount: number, currency: string) =>
  ZERO_DECIMAL.has(currency.toUpperCase()) ? Math.round(amount) : Math.round(amount * 100);

export const stripeProvider: PaymentProvider = {
  async createCheckout(secrets, input) {
    const stripe = new Stripe(secrets.secret_key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      customer_email: input.customerEmail,
      client_reference_id: input.orderId,
      metadata: { order_id: input.orderId },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: input.currency.toLowerCase(),
            unit_amount: toMinor(input.amount, input.currency),
            product_data: { name: input.description },
          },
        },
      ],
    });
    return { url: session.url!, providerPaymentId: session.id };
  },

  async parseWebhook(secrets, rawBody, headers) {
    const stripe = new Stripe(secrets.secret_key);
    const event = stripe.webhooks.constructEvent(rawBody, headers.get("stripe-signature") ?? "", secrets.webhook_secret);
    if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.expired") return null;
    const s = event.data.object as Stripe.Checkout.Session;
    return {
      providerPaymentId: s.id,
      orderId: s.metadata?.order_id,
      status: event.type === "checkout.session.completed" && s.payment_status === "paid" ? "succeeded" : "failed",
      amount: s.amount_total ? s.amount_total / 100 : undefined,
      currency: s.currency?.toUpperCase(),
      raw: event,
    };
  },
};
