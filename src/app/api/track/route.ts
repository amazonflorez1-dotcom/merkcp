import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

// Endpoint de tracking de primera parte. El workspace se deduce del landing_id / store_id
// (nunca se confía en un workspace_id enviado por el navegador).
const Body = z.object({
  landing_id: z.uuid().optional(),
  store_id: z.uuid().optional(),
  event_name: z.enum(["page_view", "lead", "add_to_cart", "begin_checkout", "purchase", "click"]),
  anonymous_id: z.string().max(64).optional(),
  session_id: z.string().max(64).optional(),
  url: z.string().max(2000).optional(),
  referrer: z.string().max(2000).optional(),
  utm_source: z.string().max(200).nullish(),
  utm_medium: z.string().max(200).nullish(),
  utm_campaign: z.string().max(200).nullish(),
  utm_content: z.string().max(200).nullish(),
  utm_term: z.string().max(200).nullish(),
  value: z.number().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(JSON.parse((await req.text()) || "{}"));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const b = parsed.data;
  const admin = createAdminClient();

  let workspace_id: string | undefined;
  let channel: "web" | "store" = "web";
  if (b.landing_id) {
    const { data } = await admin.from("landing_pages").select("workspace_id").eq("id", b.landing_id).eq("status", "published").maybeSingle();
    workspace_id = data?.workspace_id;
  } else if (b.store_id) {
    const { data } = await admin.from("stores").select("workspace_id").eq("id", b.store_id).eq("status", "active").maybeSingle();
    workspace_id = data?.workspace_id; channel = "store";
  }
  if (!workspace_id) return NextResponse.json({ ok: false }, { status: 404 });

  const ua = req.headers.get("user-agent") ?? "";
  await admin.from("analytics_events").insert({
    workspace_id, channel, event_name: b.event_name,
    entity_type: b.landing_id ? "landing_page" : "store", entity_id: b.landing_id ?? b.store_id,
    anonymous_id: b.anonymous_id, session_id: b.session_id, url: b.url, referrer: b.referrer,
    utm_source: b.utm_source, utm_medium: b.utm_medium, utm_campaign: b.utm_campaign,
    utm_content: b.utm_content, utm_term: b.utm_term, value: b.value,
    device: /mobile/i.test(ua) ? "mobile" : "desktop",
    country: req.headers.get("x-vercel-ip-country"),
    properties: (b.properties ?? {}) as never,
  });
  return NextResponse.json({ ok: true });
}
