import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// WhatsApp Cloud API (Meta). Cada cliente conecta: phone_number_id + waba_id (config) y access_token (secreto).
const GRAPH = "https://graph.facebook.com/v23.0";

export type WhatsAppSecrets = { access_token: string };
export type WhatsAppConfig = { phone_number_id: string; waba_id: string; display_phone?: string };

async function call(path: string, token: string, body?: unknown) {
  const res = await fetch(`${GRAPH}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? `WhatsApp API ${res.status}`);
  return json;
}

export function sendText(cfg: WhatsAppConfig, s: WhatsAppSecrets, to: string, text: string) {
  return call(`${cfg.phone_number_id}/messages`, s.access_token, {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: text },
  });
}

export function sendTemplate(
  cfg: WhatsAppConfig,
  s: WhatsAppSecrets,
  to: string,
  name: string,
  language = "es",
  components: unknown[] = [],
) {
  return call(`${cfg.phone_number_id}/messages`, s.access_token, {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: { name, language: { code: language }, components },
  });
}

export function listTemplates(cfg: WhatsAppConfig, s: WhatsAppSecrets) {
  return call(`${cfg.waba_id}/message_templates?limit=100`, s.access_token);
}

/** Verifica la firma X-Hub-Signature-256 del webhook de Meta. */
export function verifySignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !header) return false;
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(header);
  return a.length === b.length && timingSafeEqual(a, b);
}
