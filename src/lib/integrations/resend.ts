import "server-only";
import { Resend } from "resend";

// Cada cliente conecta su propia API key de Resend y su dominio verificado.
export type ResendSecrets = { api_key: string };
export type ResendConfig = { from_email: string; from_name?: string; domain?: string };

export function resendFor(secrets: ResendSecrets) {
  return new Resend(secrets.api_key);
}

/** Envío en lotes (Resend batch admite hasta 100 correos por llamada). */
export async function sendBatch(
  secrets: ResendSecrets,
  emails: { from: string; to: string; subject: string; html: string; tags?: { name: string; value: string }[] }[],
) {
  const resend = resendFor(secrets);
  const results = [];
  for (let i = 0; i < emails.length; i += 100) {
    const { data, error } = await resend.batch.send(emails.slice(i, i + 100));
    if (error) throw new Error(error.message);
    results.push(...(data?.data ?? []));
  }
  return results;
}

/** Añade UTM a todos los enlaces del HTML para medir el email en la analítica. */
export function withUtm(html: string, utm: { source?: string; medium?: string; campaign: string }) {
  return html.replace(/href="(https?:\/\/[^"]+)"/g, (_m, url: string) => {
    const u = new URL(url);
    u.searchParams.set("utm_source", utm.source ?? "email");
    u.searchParams.set("utm_medium", utm.medium ?? "email");
    u.searchParams.set("utm_campaign", utm.campaign);
    return `href="${u.toString()}"`;
  });
}
