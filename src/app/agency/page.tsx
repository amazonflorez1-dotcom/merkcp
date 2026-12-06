import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DEMO_MODE } from "@/lib/demo";
import { getDb } from "@/lib/workspace";
import { Card, Empty, PageHeader } from "@/components/ui";

export const metadata = { title: "Clientes" };
// Datos vivos por petición (y en modo demo no hay cookies que lo marquen como dinámico)
export const dynamic = "force-dynamic";

async function createWorkspace(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  if (!name || !slug) return;
  const supabase = await getDb();
  const { data, error } = await supabase.from("workspaces").insert({ name, slug }).select("id").single();
  if (error) throw new Error(error.message);
  // Pipeline de ventas por defecto
  const { data: pipeline } = await supabase
    .from("pipelines").insert({ workspace_id: data.id, name: "Ventas", is_default: true }).select("id").single();
  if (pipeline) {
    await supabase.from("pipeline_stages").insert(
      ["Nuevo", "Contactado", "Propuesta", "Negociación", "Ganado", "Perdido"].map((n, i) => ({
        workspace_id: data.id, pipeline_id: pipeline.id, name: n, position: i,
        is_won: n === "Ganado", is_lost: n === "Perdido", win_probability: [10, 25, 50, 75, 100, 0][i],
      })),
    );
  }
  revalidatePath("/agency");
}

export default async function AgencyPage() {
  if (!DEMO_MODE) {
    const auth = await createClient();
    const { data: user } = await auth.auth.getUser();
    if (!user.user) redirect("/login");
    const { data: profile } = await auth.from("profiles").select("is_agency_staff").eq("id", user.user.id).single();
    if (!profile?.is_agency_staff) redirect("/");
  }
  const supabase = await getDb();

  const { data: workspaces } = await supabase.from("workspaces").select("id, name, slug, status, plan").order("name");

  return (
    <main className="mx-auto max-w-5xl p-8">
      <PageHeader title="Clientes" description="Cada cliente tiene su propio espacio con conexiones, CRM, landings, tienda y analítica." />
      <Card className="mb-8">
        <form action={createWorkspace} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col text-sm">Nombre<input name="name" required className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" /></label>
          <label className="flex flex-col text-sm">Slug (URL)<input name="slug" required pattern="[a-z0-9-]{2,60}" placeholder="mi-cliente" className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" /></label>
          <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Crear cliente</button>
        </form>
      </Card>
      {!workspaces?.length ? (
        <Empty title="Aún no hay clientes">Crea el primero con el formulario de arriba.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((w) => (
            <Link key={w.id} href={`/w/${w.slug}`}>
              <Card className="transition hover:border-brand">
                <p className="font-medium">{w.name}</p>
                <p className="text-sm text-muted">/{w.slug} · {w.plan} · {w.status}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
