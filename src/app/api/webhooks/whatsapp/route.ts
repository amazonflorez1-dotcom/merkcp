import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifySignature } from "@/lib/integrations/whatsapp";

// Webhook único para todos los clientes: se enruta por phone_number_id → integración → workspace.

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(p.get("hub.challenge"));
  }
  return new NextResponse("forbidden", { status: 403 });
}

type Change = { value: { metadata: { phone_number_id: string }; contacts?: { wa_id: string; profile?: { name?: string } }[];
  messages?: { id: string; from: string; type: string; timestamp: string; [k: string]: unknown }[];
  statuses?: { id: string; status: string }[] } };

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) return new NextResponse("bad signature", { status: 401 });
  const body = JSON.parse(raw);
  const admin = createAdminClient();

  for (const entry of body.entry ?? []) {
    for (const change of (entry.changes ?? []) as Change[]) {
      const v = change.value;
      const { data: integ } = await admin.from("integrations").select("id, workspace_id")
        .eq("provider", "whatsapp_cloud").eq("config->>phone_number_id", v.metadata.phone_number_id).maybeSingle();
      if (!integ) continue;

      for (const s of v.statuses ?? []) {
        await admin.from("whatsapp_messages").update({ status: s.status as never }).eq("wa_message_id", s.id);
      }

      for (const m of v.messages ?? []) {
        const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name;
        const phone = `+${m.from}`;
        // Contacto en CRM
        let { data: contact } = await admin.from("contacts").select("id").eq("workspace_id", integ.workspace_id).eq("phone", phone).maybeSingle();
        if (!contact) {
          ({ data: contact } = await admin.from("contacts").insert({
            workspace_id: integ.workspace_id, phone, first_name: name ?? null, source: "whatsapp", whatsapp_opt_in: true,
          }).select("id").single());
        }
        const at = new Date(Number(m.timestamp) * 1000);
        const { data: conv } = await admin.from("whatsapp_conversations").upsert({
          workspace_id: integ.workspace_id, integration_id: integ.id, wa_id: m.from, contact_id: contact?.id,
          last_message_at: at.toISOString(), window_expires_at: new Date(at.getTime() + 24 * 3600e3).toISOString(), status: "open",
        }, { onConflict: "integration_id,wa_id" }).select("id").single();
        if (!conv) continue;
        await admin.from("whatsapp_messages").upsert({
          workspace_id: integ.workspace_id, conversation_id: conv.id, direction: "inbound",
          wa_message_id: m.id, type: m.type, content: m as never, status: "received",
        }, { onConflict: "wa_message_id", ignoreDuplicates: true });
        await admin.from("analytics_events").insert({
          workspace_id: integ.workspace_id, channel: "whatsapp", event_name: "wa_message_in", contact_id: contact?.id,
        });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
