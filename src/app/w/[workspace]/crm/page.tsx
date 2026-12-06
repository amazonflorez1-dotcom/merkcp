import { revalidatePath } from "next/cache";
import { getWorkspace } from "@/lib/workspace";
import { Card, Empty, PageHeader, Table } from "@/components/ui";

export const metadata = { title: "CRM" };

export default async function CrmPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace, can } = await getWorkspace(slug);

  async function addContact(formData: FormData) {
    "use server";
    const { supabase, workspace } = await getWorkspace(slug);
    const { error } = await supabase.from("contacts").insert({
      workspace_id: workspace.id,
      first_name: String(formData.get("first_name") || "") || null,
      last_name: String(formData.get("last_name") || "") || null,
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      source: "manual",
    });
    if (error) throw new Error(error.message);
    revalidatePath(`/w/${slug}/crm`);
  }

  const [{ data: contacts }, { data: stages }, { data: deals }] = await Promise.all([
    supabase.from("contacts").select("*").eq("workspace_id", workspace.id).order("created_at", { ascending: false }).limit(100),
    supabase.from("pipeline_stages").select("id, name, position").eq("workspace_id", workspace.id).order("position"),
    supabase.from("deals").select("id, title, value, stage_id").eq("workspace_id", workspace.id),
  ]);

  return (
    <>
      <PageHeader title="CRM" description="Contactos, oportunidades y actividades del cliente." />

      <h2 className="mb-3 font-medium">Pipeline</h2>
      <div className="mb-8 grid auto-cols-[220px] grid-flow-col gap-3 overflow-x-auto pb-2">
        {(stages ?? []).map((s) => (
          <Card key={s.id} className="min-h-32">
            <p className="text-sm font-medium">{s.name}</p>
            <ul className="mt-2 space-y-2 text-sm">
              {(deals ?? []).filter((d) => d.stage_id === s.id).map((d) => (
                <li key={d.id} className="rounded-md border border-border p-2">{d.title}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {can("editor") && (
        <Card className="mb-6">
          <form action={addContact} className="flex flex-wrap gap-2">
            {["first_name:Nombre", "last_name:Apellido", "email:Email", "phone:WhatsApp (+57...)"].map((f) => {
              const [name, label] = f.split(":");
              return <input key={name} name={name} placeholder={label} className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />;
            })}
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Añadir contacto</button>
          </form>
        </Card>
      )}

      {!contacts?.length ? (
        <Empty title="Sin contactos todavía">Llegarán desde landings, la tienda, WhatsApp o importación.</Empty>
      ) : (
        <Table
          head={["Nombre", "Email", "Teléfono", "Etapa", "Origen", "Alta"]}
          rows={contacts.map((c) => [
            [c.first_name, c.last_name].filter(Boolean).join(" ") || "—",
            c.email ?? "—", c.phone ?? "—", c.lifecycle_stage, c.source ?? "—",
            new Date(c.created_at).toLocaleDateString("es-CO"),
          ])}
        />
      )}
    </>
  );
}
