import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { decryptJSON, encryptJSON } from "@/lib/crypto";

export async function saveIntegrationSecrets(integrationId: string, workspaceId: string, secrets: Record<string, string>) {
  const admin = createAdminClient();
  const { error } = await admin.from("integration_secrets").upsert({
    integration_id: integrationId,
    workspace_id: workspaceId,
    ciphertext: encryptJSON(secrets),
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function getIntegrationSecrets<T = Record<string, string>>(integrationId: string): Promise<T> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("integration_secrets")
    .select("ciphertext")
    .eq("integration_id", integrationId)
    .single();
  if (error || !data) throw new Error("Credenciales no encontradas para la integración");
  return decryptJSON<T>(data.ciphertext);
}

/** Busca la integración activa de un proveedor para un workspace, con sus secretos descifrados. */
export async function getActiveIntegration<T = Record<string, string>>(workspaceId: string, provider: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("integrations")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("provider", provider as never)
    .eq("status", "connected")
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return { integration: data, secrets: await getIntegrationSecrets<T>(data.id) };
}
