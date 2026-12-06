import { revalidatePath } from "next/cache";
import { getWorkspace } from "@/lib/workspace";
import { Card, Empty, PageHeader, Table } from "@/components/ui";

export const metadata = { title: "Landing pages" };

export default async function LandingsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace, can } = await getWorkspace(slug);

  async function createLanding(formData: FormData) {
    "use server";
    const { supabase, workspace } = await getWorkspace(slug);
    const title = String(formData.get("title") ?? "").trim();
    const pageSlug = String(formData.get("slug") ?? "").trim().toLowerCase();
    const { error } = await supabase.from("landing_pages").insert({
      workspace_id: workspace.id,
      title,
      slug: pageSlug,
      content: {
        blocks: [
          { type: "hero", title, subtitle: "Edita este texto", cta: "Quiero más información" },
          { type: "form", fields: ["first_name", "email", "phone"], submitLabel: "Enviar" },
        ],
      },
    });
    if (error) throw new Error(error.message);
    revalidatePath(`/w/${slug}/landings`);
  }

  const { data: pages } = await supabase.from("landing_pages").select("*").eq("workspace_id", workspace.id).order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Landing pages" description="Un cliente puede tener todas las landings que necesite, cada una con su pasarela de pago." />
      {can("editor") && (
        <Card className="mb-6">
          <form action={createLanding} className="flex flex-wrap gap-2">
            <input name="title" required placeholder="Título" className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <input name="slug" required pattern="[a-z0-9-]{1,80}" placeholder="slug-url" className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Crear landing</button>
          </form>
        </Card>
      )}
      {!pages?.length ? <Empty title="Sin landing pages" /> : (
        <Table head={["Título", "URL pública", "Estado", "Dominio"]} rows={pages.map((p) => [
          p.title,
          <a key={p.id} className="text-brand underline" href={`/p/${slug}/${p.slug}`} target="_blank">/p/{slug}/{p.slug}</a>,
          p.status, p.custom_domain ?? "—",
        ])} />
      )}
    </>
  );
}
