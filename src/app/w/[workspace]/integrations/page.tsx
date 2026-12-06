import { revalidatePath } from "next/cache";
import { getWorkspace } from "@/lib/workspace";
import { INTEGRATIONS } from "@/lib/integrations/catalog";
import { saveIntegrationSecrets } from "@/lib/integrations/secrets";
import { Card, PageHeader } from "@/components/ui";

export const metadata = { title: "Conexiones" };

export default async function IntegrationsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace: slug } = await params;
  const { supabase, workspace, can } = await getWorkspace(slug);
  const { data: existing } = await supabase.from("integrations").select("*").eq("workspace_id", workspace.id);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  async function connect(formData: FormData) {
    "use server";
    const { supabase, workspace, can } = await getWorkspace(slug);
    if (!can("admin")) throw new Error("Solo administradores pueden conectar servicios");
    const def = INTEGRATIONS.find((i) => i.provider === formData.get("provider"));
    if (!def) throw new Error("Proveedor desconocido");

    const config = Object.fromEntries(def.config.map((f) => [f.key, String(formData.get(f.key) ?? "")]));
    const secrets = Object.fromEntries(def.secrets.map((f) => [f.key, String(formData.get(f.key) ?? "")]));

    // RLS: solo admins del workspace pueden escribir aquí
    const { data, error } = await supabase
      .from("integrations")
      .upsert({ workspace_id: workspace.id, provider: def.provider, display_name: "Principal", config, status: "connected" },
        { onConflict: "workspace_id,provider,display_name" })
      .select("id").single();
    if (error) throw new Error(error.message);
    if (Object.values(secrets).some(Boolean)) await saveIntegrationSecrets(data.id, workspace.id, secrets);
    revalidatePath(`/w/${slug}/integrations`);
  }

  return (
    <>
      <PageHeader title="Conexiones" description="Cada cliente usa sus propias cuentas. Las credenciales se guardan cifradas (AES-256-GCM)." />
      <div className="grid gap-4 lg:grid-cols-2">
        {INTEGRATIONS.map((def) => {
          const row = existing?.find((e) => e.provider === def.provider);
          const cfg = (row?.config ?? {}) as Record<string, string>;
          return (
            <Card key={def.provider}>
              <div className="mb-3 flex items-center justify-between">
                <div><p className="font-medium">{def.name}</p><p className="text-xs text-muted">{def.group}</p></div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${row?.status === "connected" ? "bg-green-500/15 text-green-600" : "bg-border text-muted"}`}>
                  {row?.status === "connected" ? "Conectado" : "Sin conectar"}
                </span>
              </div>
              {can("admin") ? (
                <form action={connect} className="space-y-2">
                  <input type="hidden" name="provider" value={def.provider} />
                  {def.config.map((f) => (
                    <input key={f.key} name={f.key} defaultValue={cfg[f.key] ?? ""} placeholder={f.label} className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
                  ))}
                  {def.secrets.map((f) => (
                    <input key={f.key} name={f.key} type="password" autoComplete="off" placeholder={row ? `${f.label} (guardado · dejar vacío para mantener)` : f.label} className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm" />
                  ))}
                  {row && (def.group === "Pagos" || def.provider === "whatsapp_cloud") && (
                    <p className="break-all text-xs text-muted">
                      Webhook: {appUrl}/api/webhooks/{def.provider === "whatsapp_cloud" ? "whatsapp" : `payments/${def.provider}/${row.id}`}
                    </p>
                  )}
                  <button className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white">{row ? "Actualizar" : "Conectar"}</button>
                </form>
              ) : (
                <p className="text-sm text-muted">Pide a un administrador que gestione esta conexión.</p>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
