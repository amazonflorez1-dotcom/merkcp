import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Formulario de landing → contacto en CRM + submission + evento "lead" en analítica.
export async function POST(req: NextRequest, { params }: { params: Promise<{ landingId: string }> }) {
  const { landingId } = await params;
  const admin = createAdminClient();
  const { data: page } = await admin.from("landing_pages").select("id, workspace_id, slug")
    .eq("id", landingId).eq("status", "published").maybeSingle();
  if (!page) return NextResponse.json({ error: "Landing no encontrada" }, { status: 404 });

  const form = Object.fromEntries((await req.formData()).entries()) as Record<string, string>;
  const ref = new URL(req.headers.get("referer") ?? "http://x");
  const utm = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
    .map((k) => [k, ref.searchParams.get(k)]).filter(([, v]) => v));
  const email = form.email?.trim().toLowerCase() || null;
  const phone = form.phone?.replace(/[^\d+]/g, "") || null;

  // Upsert manual por email (índice único parcial sobre lower(email))
  let contactId: string | undefined;
  if (email) {
    const { data } = await admin.from("contacts").select("id").eq("workspace_id", page.workspace_id).ilike("email", email).maybeSingle();
    contactId = data?.id;
  }
  if (!contactId) {
    const { data } = await admin.from("contacts").insert({
      workspace_id: page.workspace_id, email, phone,
      first_name: form.first_name || null, last_name: form.last_name || null, company: form.company || null,
      source: `landing:${page.slug}`, utm, email_opt_in: !!email,
    }).select("id").single();
    contactId = data?.id;
  }

  await Promise.all([
    admin.from("form_submissions").insert({ workspace_id: page.workspace_id, landing_page_id: page.id, contact_id: contactId, data: form, utm }),
    admin.from("analytics_events").insert({
      workspace_id: page.workspace_id, channel: "web", event_name: "lead", entity_type: "landing_page", entity_id: page.id,
      contact_id: contactId, url: ref.toString(), utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign,
    }),
  ]);

  return NextResponse.redirect(new URL(`${ref.pathname}?gracias=1`, req.url), 303);
}
