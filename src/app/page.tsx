import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEMO_MODE } from "@/lib/demo";

// Datos vivos por petición (y en modo demo no hay cookies que lo marquen como dinámico)
export const dynamic = "force-dynamic";

// Enrutador de entrada: staff → panel de agencia; cliente → su portal.
export default async function Home() {
  if (DEMO_MODE) redirect("/agency");
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("is_agency_staff").eq("id", auth.user.id).single();
  if (profile?.is_agency_staff) redirect("/agency");

  const { data: memberships } = await supabase
    .from("workspace_members")
    .select("workspaces(slug)")
    .eq("user_id", auth.user.id)
    .limit(1);
  const slug = (memberships?.[0]?.workspaces as { slug: string } | null)?.slug;
  if (slug) redirect(`/w/${slug}`);

  return (
    <main className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold">Aún no tienes acceso a ningún cliente</h1>
      <p className="mt-2 text-muted">Pide a tu agencia que te invite a tu espacio en MERKCP.</p>
    </main>
  );
}
