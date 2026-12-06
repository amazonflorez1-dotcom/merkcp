# Arquitectura de MERKCP

```
                 ┌──────────────── GitHub (repo + CI) ────────────────┐
                 │                                                     ▼
 Agencia ──┐                                                  Vercel (Next.js 15)
 Clientes ─┼──► /agency · /w/<cliente>/* (portal, RLS) ───────► Supabase Postgres + Auth + Storage
 Visitantes┘    /p/<cliente>/<landing> · /api/track · /api/forms        ▲
                                                                         │ service role (solo API)
 Meta WhatsApp ──► /api/webhooks/whatsapp ───────────────────────────────┤
 Resend ─────────► /api/webhooks/resend ─────────────────────────────────┤
 Stripe/MP/Wompi ► /api/webhooks/payments/<prov>/<integrationId> ────────┘
 Notion: documentación, mapa de infraestructura, roadmap
```

## Multi-tenancy
- `workspaces` = clientes. `workspace_members(user_id, role)` = usuarios del cliente (owner/admin/editor/viewer).
- `profiles.is_agency_staff` = equipo de la agencia: ve y gestiona todos los clientes.
- RLS en todas las tablas: `has_workspace_role(workspace_id, rol_mínimo)`.
- Lectura anónima solo de landings publicadas, tiendas activas y sus productos.

## Credenciales por cliente
`integrations` (config visible) + `integration_secrets` (cifrado AES-256-GCM, sin políticas RLS → solo service role).

## Analítica de marketing
- `analytics_events`: eventos con UTM, canal, valor, contacto.
- `ad_spend`: inversión diaria por plataforma/campaña (manual o sincronizada desde Meta/Google Ads).
- Vistas: `marketing_daily_metrics` (embudo diario por canal/campaña) y `campaign_performance` (CAC, ROAS, tasa de lead).

## Roadmap
1. **Fase 1 (base)** — portal, CRM, conexiones, landings con formulario, tracking. ✅ esqueleto
2. **Fase 2** — editor visual de landings, envío de campañas Resend (cola con cron de Vercel), inbox WhatsApp en tiempo real (Supabase Realtime), checkout en landings.
3. **Fase 3** — tiendas completas (carrito, checkout, envíos, dominios propios por cliente), sincronización de Meta/Google Ads a `ad_spend`.
4. **Fase 4** — automatizaciones (flujos), lead scoring, reportes PDF por cliente, IA (Claude) para copys y segmentación.
