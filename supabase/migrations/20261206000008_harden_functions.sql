-- MERKCP · 008 · Endurecer funciones SECURITY DEFINER (advisors de Supabase)
-- Las funciones de trigger no deben poder llamarse vía /rpc.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_workspace() from public, anon, authenticated;
-- Los helpers de RLS los necesita `authenticated` (las políticas se evalúan con su rol),
-- pero los visitantes anónimos no.
revoke execute on function public.is_agency_staff() from public, anon;
revoke execute on function public.has_workspace_role(uuid, public.workspace_role) from public, anon;
grant execute on function public.is_agency_staff() to authenticated;
grant execute on function public.has_workspace_role(uuid, public.workspace_role) to authenticated;
