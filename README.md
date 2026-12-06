# MERKCP

Plataforma multi-cliente de marketing. La **agencia** administra a sus **clientes**; cada cliente tiene su propio
**portal** con:

| Módulo | Qué hace | Tecnología |
|---|---|---|
| Conexiones | Cada cliente conecta *sus* cuentas (credenciales cifradas) | AES-256-GCM + Supabase |
| CRM | Contactos, pipeline de ventas, actividades | Supabase |
| WhatsApp | Bandeja compartida, plantillas, envíos | WhatsApp Cloud API (Meta) |
| Email marketing | Plantillas y campañas segmentadas | Resend |
| Landing pages | Varias por cliente, formularios → CRM, pagos | Next.js + bloques JSON |
| Pagos | Pasarela independiente por cliente / landing / tienda | Stripe · Mercado Pago · Wompi (PayPal próximamente) |
| Tienda | Catálogo, subida de artículos e imágenes, pedidos | Supabase Storage |
| Analítica | Embudo, canales, campañas UTM, CAC y ROAS | `analytics_events` + vistas SQL |

## Empezar (5 minutos)

**Requisitos:** Node 24 LTS (`nvm use`), Git, cuenta con acceso al proyecto de Supabase, Vercel y el repo de GitHub.

```bash
git clone <url-del-repo> merkcp && cd merkcp
npm install
cp .env.example .env.local   # pide los valores al equipo (1Password / Vercel)
npm run dev                  # http://localhost:3000
```

Alternativa sin instalar nada: abre el repo en **GitHub Codespaces** o en VS Code con *Dev Containers*
(`.devcontainer/` ya está configurado con Node 24, GitHub CLI, Vercel CLI y Claude Code).

Si ya tienes el proyecto enlazado a Vercel: `vercel env pull .env.local` descarga las variables.

### Primer usuario de agencia
1. Entra en `/login` con tu correo (enlace mágico).
2. En Supabase → SQL Editor: `update profiles set is_agency_staff = true where id = (select id from auth.users where email = 'tu@correo.com');`
3. Ve a `/agency` y crea el primer cliente.

## Estructura

```
src/
  app/
    agency/                 Panel de la agencia (todos los clientes)
    w/[workspace]/          Portal del cliente: crm, whatsapp, email, landings, store, analytics, integrations, settings
    p/[workspace]/[slug]/   Landing pública
    api/track               Tracking de analítica (primera parte)
    api/forms/[landingId]   Formularios de landing → CRM
    api/webhooks/           whatsapp · resend · payments/[provider]/[integrationId]
  lib/
    supabase/               client (navegador) · server (RLS) · admin (service role, solo API)
    integrations/           whatsapp · resend · payments/* · secrets · catalog
    crypto.ts               Cifrado de credenciales
    workspace.ts            getWorkspace(slug) + permisos por rol
  types/database.ts         Tipos generados de Supabase
supabase/migrations/        Esquema versionado (fuente de verdad de la BD)
docs/ARCHITECTURE.md        Arquitectura y decisiones
```

## Trabajar en equipo
Lee [CONTRIBUTING.md](CONTRIBUTING.md). Resumen: rama por tarea → PR → CI verde + preview de Vercel → merge a `main` → deploy a producción.

## Claude Code
El repo incluye `CLAUDE.md` (reglas del proyecto), `.claude/settings.json` (permisos compartidos) y `.mcp.json`
(Supabase, Notion, Vercel y GitHub). Cada persona autoriza los MCP con su propia cuenta la primera vez.
