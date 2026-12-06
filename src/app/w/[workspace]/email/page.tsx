import { getWorkspace } from "@/lib/workspace";
import { Empty, PageHeader, Table } from "@/components/ui";

export const metadata = { title: "Email marketing" };

export default async function EmailPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace } = await getWorkspace(slug);
  const [{ data: campaigns }, { data: resend }] = await Promise.all([
    supabase.from("email_campaigns").select("*").eq("workspace_id", workspace.id).order("created_at", { ascending: false }),
    supabase.from("integrations").select("id, status").eq("workspace_id", workspace.id).eq("provider", "resend").maybeSingle(),
  ]);

  return (
    <>
      <PageHeader title="Email marketing" description="Campañas enviadas con la cuenta de Resend del cliente." />
      {resend?.status !== "connected" && (
        <p className="mb-4 rounded-lg bg-amber-500/10 p-3 text-sm">Conecta Resend en <a className="underline" href={`/w/${slug}/integrations`}>Conexiones</a> para enviar campañas.</p>
      )}
      {!campaigns?.length ? (
        <Empty title="Sin campañas">Crea plantillas y campañas segmentadas por etiquetas o etapa del CRM.</Empty>
      ) : (
        <Table head={["Campaña", "Asunto", "Estado", "Enviada"]} rows={campaigns.map((c) => [
          c.name, c.subject, c.status, c.sent_at ? new Date(c.sent_at).toLocaleString("es-CO") : "—",
        ])} />
      )}
    </>
  );
}
