import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";

// Eventos de Resend (entregado, abierto, clic, rebote) → email_messages + analítica.
const MAP: Record<string, { status: string; field?: string; event?: string }> = {
  "email.sent": { status: "sent", field: "sent_at" },
  "email.delivered": { status: "delivered", field: "delivered_at" },
  "email.opened": { status: "opened", field: "opened_at", event: "email_open" },
  "email.clicked": { status: "clicked", field: "clicked_at", event: "email_click" },
  "email.bounced": { status: "bounced", field: "bounced_at" },
  "email.complained": { status: "complained" },
};

export async function POST(req: NextRequest) {
  const raw = await req.text();
  try {
    new Resend().webhooks.verify({
      payload: raw,
      headers: { id: req.headers.get("svix-id")!, timestamp: req.headers.get("svix-timestamp")!, signature: req.headers.get("svix-signature")! },
      webhookSecret: process.env.RESEND_WEBHOOK_SECRET!,
    });
  } catch {
    return new NextResponse("bad signature", { status: 401 });
  }
  const evt = JSON.parse(raw) as { type: string; created_at: string; data: { email_id: string } };
  const m = MAP[evt.type];
  if (!m) return NextResponse.json({ ignored: true });

  const admin = createAdminClient();
  const { data: msg } = await admin.from("email_messages").select("id, workspace_id, contact_id, campaign_id")
    .eq("resend_id", evt.data.email_id).maybeSingle();
  if (!msg) return NextResponse.json({ ok: true });

  await admin.from("email_messages").update({ status: m.status as never, ...(m.field ? { [m.field]: evt.created_at } : {}) }).eq("id", msg.id);
  if (m.event) {
    await admin.from("analytics_events").insert({
      workspace_id: msg.workspace_id, channel: "email", event_name: m.event,
      entity_type: "email_campaign", entity_id: msg.campaign_id, contact_id: msg.contact_id,
    });
  }
  return NextResponse.json({ ok: true });
}
