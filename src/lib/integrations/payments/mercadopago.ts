import "server-only";
import type { PaymentProvider } from "./types";

// Mercado Pago Checkout Pro vía REST. Secretos: access_token.
const API = "https://api.mercadopago.com";

export const mercadoPagoProvider: PaymentProvider = {
  async createCheckout(secrets, input) {
    const res = await fetch(`${API}/checkout/preferences`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secrets.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        external_reference: input.orderId,
        items: [{ title: input.description, quantity: 1, unit_price: input.amount, currency_id: input.currency }],
        payer: input.customerEmail ? { email: input.customerEmail } : undefined,
        back_urls: { success: input.successUrl, failure: input.cancelUrl, pending: input.successUrl },
        auto_return: "approved",
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message ?? "Mercado Pago error");
    return { url: json.init_point, providerPaymentId: json.id };
  },

  async parseWebhook(secrets, rawBody) {
    // MP envía solo el id; consultamos el pago para obtener el estado real.
    const body = JSON.parse(rawBody);
    if (body?.type !== "payment" || !body?.data?.id) return null;
    const res = await fetch(`${API}/v1/payments/${body.data.id}`, {
      headers: { Authorization: `Bearer ${secrets.access_token}` },
    });
    const p = await res.json();
    const map: Record<string, "pending" | "authorized" | "succeeded" | "failed" | "refunded"> = {
      approved: "succeeded", authorized: "authorized", pending: "pending", in_process: "pending",
      rejected: "failed", cancelled: "failed", refunded: "refunded", charged_back: "refunded",
    };
    return {
      providerPaymentId: String(p.id),
      orderId: p.external_reference,
      status: map[p.status] ?? "pending",
      amount: p.transaction_amount,
      currency: p.currency_id,
      raw: p,
    };
  },
};
