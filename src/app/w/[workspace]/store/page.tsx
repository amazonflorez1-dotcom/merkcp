import { revalidatePath } from "next/cache";
import { getWorkspace } from "@/lib/workspace";
import { Card, Empty, PageHeader, Table, money } from "@/components/ui";

export const metadata = { title: "Tienda" };

export default async function StorePage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace, can } = await getWorkspace(slug);
  const { data: store } = await supabase.from("stores").select("*").eq("workspace_id", workspace.id).limit(1).maybeSingle();

  async function createStore() {
    "use server";
    const { supabase, workspace } = await getWorkspace(slug);
    await supabase.from("stores").insert({ workspace_id: workspace.id, name: workspace.name, slug: "tienda" });
    revalidatePath(`/w/${slug}/store`);
  }

  async function addProduct(formData: FormData) {
    "use server";
    const { supabase, workspace } = await getWorkspace(slug);
    const storeId = String(formData.get("store_id"));
    const name = String(formData.get("name") ?? "").trim();
    const file = formData.get("image") as File | null;
    const images: string[] = [];
    if (file && file.size > 0) {
      // Ruta: <workspace_id>/<archivo> — las políticas de Storage validan la carpeta
      const path = `${workspace.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase.storage.from("products").upload(path, file, { contentType: file.type });
      if (error) throw new Error(error.message);
      images.push(supabase.storage.from("products").getPublicUrl(path).data.publicUrl);
    }
    const { error } = await supabase.from("products").insert({
      workspace_id: workspace.id,
      store_id: storeId,
      name,
      slug: name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36),
      price: Number(formData.get("price") ?? 0),
      stock: formData.get("stock") ? Number(formData.get("stock")) : null,
      description: String(formData.get("description") ?? "") || null,
      images,
      status: "active",
    });
    if (error) throw new Error(error.message);
    revalidatePath(`/w/${slug}/store`);
  }

  if (!store) {
    return (
      <>
        <PageHeader title="Tienda" description="Catálogo, pedidos y pagos del cliente." />
        <Empty title="Este cliente aún no tiene tienda">
          {can("admin") && <form action={createStore}><button className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Crear tienda</button></form>}
        </Empty>
      </>
    );
  }

  const [{ data: products }, { data: orders }] = await Promise.all([
    supabase.from("products").select("*").eq("store_id", store.id).order("created_at", { ascending: false }),
    supabase.from("orders").select("*").eq("store_id", store.id).order("created_at", { ascending: false }).limit(20),
  ]);

  return (
    <>
      <PageHeader title={`Tienda · ${store.name}`} description={`Estado: ${store.status} · Moneda: ${store.currency}`} />
      {can("editor") && (
        <Card className="mb-6">
          <form action={addProduct} className="flex flex-wrap gap-2">
            <input type="hidden" name="store_id" value={store.id} />
            <input name="name" required placeholder="Producto" className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <input name="price" type="number" step="0.01" min="0" required placeholder="Precio" className="w-32 rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <input name="stock" type="number" min="0" placeholder="Stock" className="w-24 rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <input name="description" placeholder="Descripción" className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
            <input name="image" type="file" accept="image/*" className="text-sm" />
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">Subir artículo</button>
          </form>
        </Card>
      )}
      <h2 className="mb-3 font-medium">Productos</h2>
      {!products?.length ? <Empty title="Sin productos" /> : (
        <Table head={["Producto", "Precio", "Stock", "Estado"]} rows={products.map((p) => [p.name, money(p.price, store.currency), p.stock ?? "∞", p.status])} />
      )}
      <h2 className="mb-3 mt-8 font-medium">Últimos pedidos</h2>
      {!orders?.length ? <Empty title="Sin pedidos" /> : (
        <Table head={["#", "Total", "Estado", "Fecha"]} rows={orders.map((o) => [o.number, money(o.total, o.currency), o.status, new Date(o.created_at).toLocaleString("es-CO")])} />
      )}
    </>
  );
}
