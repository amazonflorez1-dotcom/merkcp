import { getWorkspace } from "@/lib/workspace";
import { Empty, PageHeader, Table } from "@/components/ui";

export const metadata = { title: "WhatsApp" };

export default async function WhatsAppPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace } = await getWorkspace(slug);
  const { data: conversations } = await supabase
    .from("whatsapp_conversations")
    .select("id, wa_id, status, last_message_at, unread_count, contacts(first_name, last_name)")
    .eq("workspace_id", workspace.id)
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .limit(50);

  return (
    <>
      <PageHeader title="WhatsApp" description="Bandeja compartida de la WhatsApp Cloud API del cliente." />
      {!conversations?.length ? (
        <Empty title="Sin conversaciones">Conecta el número en Conexiones y configura el webhook de Meta hacia /api/webhooks/whatsapp.</Empty>
      ) : (
        <Table head={["Contacto", "Número", "Estado", "No leídos", "Último mensaje"]} rows={conversations.map((c) => {
          const ct = c.contacts as { first_name: string | null; last_name: string | null } | null;
          return [
            [ct?.first_name, ct?.last_name].filter(Boolean).join(" ") || "—", c.wa_id, c.status, c.unread_count,
            c.last_message_at ? new Date(c.last_message_at).toLocaleString("es-CO") : "—",
          ];
        })} />
      )}
    </>
  );
}
