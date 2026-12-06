# MERKCP — guía para Claude Code

Plataforma multi-cliente (agencia → clientes) de marketing: CRM, WhatsApp Cloud API, email (Resend),
landing pages, pasarelas de pago por cliente, tiendas y analítica de marketing.

## Stack
Next.js 15 (App Router, Server Components/Actions) · TypeScript estricto · Tailwind 4 · Supabase (Postgres + Auth + Storage, proyecto `svbuddzmgjjuntfyauiv`) · Vercel · GitHub.

## Reglas de oro
1. **Multi-tenant**: cada tabla de negocio tiene `workspace_id` y RLS con `public.has_workspace_role(workspace_id, '<rol>')`. Una tabla nueva sin eso no se aprueba.
2. **Cambios de BD** solo vía migración nueva en `supabase/migrations/` (nunca editar una ya aplicada). Después: `npm run db:types`.
   Este proyecto de Supabase NO concede permisos automáticos: la migración 009 fija privilegios por defecto, pero verifica que `anon` solo tenga SELECT en lo público y que las tablas de secretos no tengan grants para `authenticated`.
3. `createClient()` de `@/lib/supabase/server` (respeta RLS) para todo lo del usuario. `createAdminClient()` (salta RLS) **solo** en `src/app/api/**` (webhooks, tracking, formularios públicos), validando el workspace desde la BD, nunca desde el body.
4. Credenciales de clientes: `saveIntegrationSecrets` / `getIntegrationSecrets` (AES-256-GCM). Nunca devolverlas al navegador ni loguearlas.
5. Portal: rutas bajo `src/app/w/[workspace]/`, cargar contexto con `getWorkspace(slug)` y comprobar `can('editor'|'admin')` en acciones.
6. Nuevas pasarelas: implementar `PaymentProvider` en `src/lib/integrations/payments/` y registrarla en `index.ts` + `catalog.ts`.
7. Eventos de marketing → `analytics_events` (nombres: page_view, lead, add_to_cart, begin_checkout, purchase, email_open, email_click, wa_message_in).

## Comandos
`npm run dev` · `npm run lint` · `npm run typecheck` · `npm run build` · `npm run db:types`

## Documentación
Arquitectura: `docs/ARCHITECTURE.md` · Mapa de infraestructura y roadmap en Notion: https://app.notion.com/p/42e60b490c9581eb9606c7c0f47f03f4
