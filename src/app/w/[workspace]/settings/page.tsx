import { revalidatePath } from "next/cache";
import { getWorkspace } from "@/lib/workspace";
import { Card, PageHeader, Table } from "@/components/ui";

export const metadata = { title: "Equipo y ajustes" };

export default async function SettingsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace, can } = await getWorkspace(slug);

  async function invite(formData: FormData) {
    "use server";
    const { supabase, workspace, user } = await getWorkspace(slug);
    const { error } = await supabase.from("workspace_invitations").insert({
      workspace_id: workspace.id,
      email: String(formData.get("email")).trim().toLowerCase(),
      role: String(formData.get("role")) as "admin" | "editor" | "viewer",
      invited_by: user?.id ?? null,
    });
    if (error) throw new Error(error.message);
    // TODO: enviar correo de invitación con Resend (RESEND_API_KEY de la agencia) → /invite/<token>
    revalidatePath(`/w/${slug}/settings`);
  }

  const [{ data: members }, { data: invites }] = await Promise.all([
    supabase.from("workspace_members").select("user_id, role, created_at").eq("workspace_id", workspace.id),
    supabase.from("workspace_invitations").select("*").eq("workspace_id", workspace.id).is("accepted_at", null),
  ]);

  return (
    <>
      <PageHeader title="Equipo y ajustes" description="Usuarios del cliente que acceden a este portal y su nivel de permisos." />
      <Card className="mb-6 text-sm">
        <p><b>Roles:</b> <i>owner/admin</i> gestionan conexiones y equipo · <i>editor</i> crea contactos, landings, productos y campañas · <i>viewer</i> solo consulta.</p>
      </Card>
      {can("admin") && (
        <Card className="mb-6">
          <form action={invite} className="flex flex-wrap gap-2">
            <input name="email" type="email" required placeholder="email@cliente.com" className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <select name="role" className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm">
              <option value="editor">Editor</option><option value="viewer">Solo lectura</option><option value="admin">Admin</option>
            </select>
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Invitar</button>
          </form>
        </Card>
      )}
      <h2 className="mb-3 font-medium">Miembros</h2>
      <Table head={["Usuario", "Rol", "Desde"]} rows={(members ?? []).map((m) => [m.user_id.slice(0, 8) + "…", m.role, new Date(m.created_at).toLocaleDateString("es-CO")])} />
      {!!invites?.length && (
        <>
          <h2 className="mb-3 mt-8 font-medium">Invitaciones pendientes</h2>
          <Table head={["Email", "Rol", "Expira"]} rows={invites.map((i) => [i.email, i.role, new Date(i.expires_at).toLocaleDateString("es-CO")])} />
        </>
      )}
    </>
  );
}
