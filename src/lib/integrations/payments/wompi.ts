import "server-only";
import { createHash } from "node:crypto";
import type { PaymentProvider } from "./types";

// Wompi (Colombia) — Web Checkout por redirección.
// Secretos: public_key, integrity_secret, events_secret.
export const wompiProvider: PaymentProvider = {
  async createCheckout(secrets, input) {
    const amountInCents = Math.round(input.amount * 100);
    const reference = input.orderId;
    const signature = createHash("sha256")
      .update(`${reference}${amountInCents}${input.currency}${secrets.integrity_secret}`)
      .digest("hex");
    const u = new URL("https://checkout.wompi.co/p/");
    u.searchParams.set("public-key", secrets.public_key);
    u.searchParams.set("currency", input.currency);
    u.searchParams.set("amount-in-cents", String(amountInCents));
    u.searchParams.set("reference", reference);
    u.searchParams.set("signature:integrity", signature);
    u.searchParams.set("redirect-url", input.successUrl);
    return { url: u.toString(), providerPaymentId: reference };
  },

  async parseWebhook(secrets, rawBody) {
    const evt = JSON.parse(rawBody);
    // Validación del checksum de eventos de Wompi
    const props: string[] = evt?.signature?.properties ?? [];
    const values = props
      .map((path) => path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], evt.data))
      .join("");
    const checksum = createHash("sha256").update(`${values}${evt.timestamp}${secrets.events_secret}`).digest("hex");
    if (checksum !== evt?.signature?.checksum) throw new Error("Firma Wompi inválida");

    const tx = evt?.data?.transaction;
    if (!tx) return null;
    const map: Record<string, "pending" | "succeeded" | "failed"> = {
      APPROVED: "succeeded", PENDING: "pending", DECLINED: "failed", VOIDED: "failed", ERROR: "failed",
    };
    return {
      providerPaymentId: tx.id,
      orderId: tx.reference,
      status: map[tx.status] ?? "pending",
      amount: tx.amount_in_cents / 100,
      currency: tx.currency,
      raw: evt,
    };
  },
};
