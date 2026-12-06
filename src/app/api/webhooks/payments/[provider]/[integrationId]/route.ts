import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getIntegrationSecrets } from "@/lib/integrations/secrets";
import { getPaymentProvider } from "@/lib/integrations/payments";

// Webhook por cliente y pasarela: /api/webhooks/payments/<provider>/<integrationId>
// Así cada cliente valida con SUS propios secretos.
export async function POST(req: NextRequest, { params }: { params: Promise<{ provider: string; integrationId: string }> }) {
  const { provider, integrationId } = await params;
  const admin = createAdminClient();
  const { data: integ } = await admin.from("integrations").select("id, workspace_id, provider")
    .eq("id", integrationId).eq("provider", provider as never).maybeSingle();
  if (!integ) return new NextResponse("not found", { status: 404 });

  const raw = await req.text();
  let evt;
  try {
    evt = await getPaymentProvider(provider).parseWebhook(await getIntegrationSecrets(integ.id), raw, req.headers);
  } catch (e) {
    return new NextResponse(`invalid: ${(e as Error).message}`, { status: 400 });
  }
  if (!evt) return NextResponse.json({ ignored: true });

  await admin.from("payments").upsert({
    workspace_id: integ.workspace_id, integration_id: integ.id, provider: integ.provider,
    provider_payment_id: evt.providerPaymentId, order_id: evt.orderId ?? null,
    amount: evt.amount ?? 0, currency: evt.currency ?? "COP", status: evt.status, raw: evt.raw as never,
  }, { onConflict: "provider,provider_payment_id" });

  if (evt.orderId && evt.status === "succeeded") {
    const { data: order } = await admin.from("orders").update({ status: "paid" })
      .eq("id", evt.orderId).eq("workspace_id", integ.workspace_id).neq("status", "paid")
      .select("id, total, currency, contact_id, utm").maybeSingle();
    if (order) {
      const utm = (order.utm ?? {}) as Record<string, string>;
      await admin.from("analytics_events").insert({
        workspace_id: integ.workspace_id, channel: "store", event_name: "purchase", entity_type: "order", entity_id: order.id,
        contact_id: order.contact_id, value: order.total, currency: order.currency,
        utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign,
      });
      if (order.contact_id) await admin.from("contacts").update({ lifecycle_stage: "customer" }).eq("id", order.contact_id);
    }
  }
  return NextResponse.json({ ok: true });
}
