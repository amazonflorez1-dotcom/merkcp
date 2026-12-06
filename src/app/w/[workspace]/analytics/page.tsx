import { getWorkspace } from "@/lib/workspace";
import { Empty, PageHeader, Stat, Table, money } from "@/components/ui";

export const metadata = { title: "Analítica" };

export default async function AnalyticsPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspace: string }>;
  searchParams: Promise<{ days?: string }>;
}) {
  const { workspace: slug } = await params;
  const days = Math.min(365, Math.max(1, Number((await searchParams).days ?? 30)));
  const { supabase, workspace } = await getWorkspace(slug);
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);

  const [{ data: daily }, { data: campaigns }] = await Promise.all([
    supabase.from("marketing_daily_metrics").select("*").eq("workspace_id", workspace.id).gte("day", since),
    supabase.from("campaign_performance").select("*").eq("workspace_id", workspace.id).order("revenue", { ascending: false }).limit(20),
  ]);

  const sum = (k: "sessions" | "leads" | "purchases" | "revenue" | "email_clicks" | "whatsapp_inbound") =>
    (daily ?? []).reduce((s, r) => s + Number(r[k] ?? 0), 0);
  const sessions = sum("sessions"), leads = sum("leads"), purchases = sum("purchases"), revenue = sum("revenue");

  // Por canal
  const byChannel = new Map<string, { sessions: number; leads: number; purchases: number; revenue: number }>();
  for (const r of daily ?? []) {
    const c = byChannel.get(r.channel!) ?? { sessions: 0, leads: 0, purchases: 0, revenue: 0 };
    c.sessions += Number(r.sessions ?? 0); c.leads += Number(r.leads ?? 0);
    c.purchases += Number(r.purchases ?? 0); c.revenue += Number(r.revenue ?? 0);
    byChannel.set(r.channel!, c);
  }

  return (
    <>
      <PageHeader
        title="Analítica de marketing"
        description={`Últimos ${days} días · embudo, canales y campañas (UTM)`}
        action={<div className="flex gap-2 text-sm">{[7, 30, 90].map((d) => <a key={d} href={`?days=${d}`} className={`rounded-md border border-border px-3 py-1 ${d === days ? "bg-brand text-white" : ""}`}>{d}d</a>)}</div>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Sesiones" value={sessions} />
        <Stat label="Leads" value={leads} hint={sessions ? `Conv. ${((leads / sessions) * 100).toFixed(1)}%` : undefined} />
        <Stat label="Compras" value={purchases} hint={leads ? `Lead→venta ${((purchases / leads) * 100).toFixed(1)}%` : undefined} />
        <Stat label="Ingresos" value={money(revenue)} hint={purchases ? `Ticket medio ${money(revenue / purchases)}` : undefined} />
      </div>

      <h2 className="mb-3 mt-8 font-medium">Por canal</h2>
      {!byChannel.size ? <Empty title="Sin datos todavía">Instala el snippet de tracking o publica una landing para empezar a medir.</Empty> : (
        <Table head={["Canal", "Sesiones", "Leads", "Compras", "Ingresos"]} rows={[...byChannel].map(([ch, v]) => [ch, v.sessions, v.leads, v.purchases, money(v.revenue)])} />
      )}

      <h2 className="mb-3 mt-8 font-medium">Campañas (CAC / ROAS)</h2>
      {!campaigns?.length ? <Empty title="Sin campañas medidas">Usa utm_campaign en tus enlaces y registra la inversión en ad_spend.</Empty> : (
        <Table head={["Campaña", "Inversión", "Leads", "Compras", "Ingresos", "CAC", "ROAS"]} rows={campaigns.map((c) => [
          c.campaign, money(c.spend), c.leads, c.purchases, money(c.revenue), c.cac ? money(c.cac) : "—", c.roas ? `${c.roas}x` : "—",
        ])} />
      )}
    </>
  );
}
