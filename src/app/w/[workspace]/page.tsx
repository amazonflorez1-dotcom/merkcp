import { getWorkspace } from "@/lib/workspace";
import { PageHeader, Stat, money } from "@/components/ui";

export default async function Overview({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace } = await getWorkspace(slug);
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);

  const [contacts, deals, orders, metrics] = await Promise.all([
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("workspace_id", workspace.id),
    supabase.from("deals").select("value").eq("workspace_id", workspace.id).is("closed_at", null),
    supabase.from("orders").select("total").eq("workspace_id", workspace.id).eq("status", "paid").gte("created_at", since),
    supabase.from("marketing_daily_metrics").select("leads, sessions").eq("workspace_id", workspace.id).gte("day", since),
  ]);
  const pipeline = (deals.data ?? []).reduce((s, d) => s + Number(d.value), 0);
  const revenue = (orders.data ?? []).reduce((s, o) => s + Number(o.total), 0);
  const leads = (metrics.data ?? []).reduce((s, m) => s + Number(m.leads ?? 0), 0);
  const sessions = (metrics.data ?? []).reduce((s, m) => s + Number(m.sessions ?? 0), 0);

  return (
    <>
      <PageHeader title={`Hola, ${workspace.name}`} description="Resumen de los últimos 30 días" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Contactos en CRM" value={contacts.count ?? 0} />
        <Stat label="Pipeline abierto" value={money(pipeline)} />
        <Stat label="Ventas (30 días)" value={money(revenue)} />
        <Stat label="Leads (30 días)" value={leads} hint={sessions ? `${((leads / sessions) * 100).toFixed(1)}% de ${sessions} sesiones` : undefined} />
      </div>
    </>
  );
}
