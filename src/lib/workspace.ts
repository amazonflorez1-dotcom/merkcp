import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type Role = Database["public"]["Enums"]["workspace_role"];
const RANK: Record<Role, number> = { viewer: 1, editor: 2, admin: 3, owner: 4 };

/** Carga el workspace por slug y el rol del usuario. RLS garantiza que solo ve los suyos. */
export const getWorkspace = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: workspace } = await supabase.from("workspaces").select("*").eq("slug", slug).maybeSingle();
  if (!workspace) notFound();

  const [{ data: member }, { data: profile }] = await Promise.all([
    supabase.from("workspace_members").select("role").eq("workspace_id", workspace.id).eq("user_id", auth.user.id).maybeSingle(),
    supabase.from("profiles").select("is_agency_staff, full_name").eq("id", auth.user.id).single(),
  ]);

  const isStaff = !!profile?.is_agency_staff;
  const role: Role = isStaff ? "owner" : (member?.role ?? "viewer");
  return {
    supabase,
    user: auth.user,
    workspace,
    role,
    isStaff,
    can: (min: Role) => RANK[role] >= RANK[min],
  };
});
