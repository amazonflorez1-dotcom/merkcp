-- MERKCP · 009 · Permisos de la Data API
-- Los proyectos nuevos de Supabase ya no conceden privilegios automáticos sobre
-- tablas nuevas en `public`. Sin GRANT, ningún rol (ni service_role) puede usarlas
-- vía API. RLS sigue siendo quien decide QUÉ filas ve cada usuario.

-- Servidor (clave secreta): acceso total
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Usuarios con sesión: CRUD filtrado por RLS
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Credenciales cifradas: nunca desde el navegador
revoke all on public.integration_secrets from authenticated;

-- Visitantes anónimos: solo lectura de lo publicado (RLS limita a publicado/activo)
grant usage on schema public to anon;
grant select on public.landing_pages, public.stores, public.products, public.product_categories to anon;

-- Tablas futuras: mismos permisos por defecto (cada tabla nueva DEBE tener RLS activado)
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
