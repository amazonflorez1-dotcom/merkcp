# Cómo colaborar en MERKCP

## Accesos que necesita una persona nueva
| Servicio | Dónde se invita | Rol sugerido |
|---|---|---|
| GitHub | Repo → Settings → Collaborators | Write |
| Supabase | Organización → Team → Invite | Developer |
| Vercel | Team → Members → Invite | Member |
| Notion | Página "MERKCP — Mapa de infraestructura" → Share | Can edit |

Variables de entorno: nunca por chat ni en el repo. Usa `vercel env pull .env.local` o un gestor de contraseñas.

## Flujo de trabajo
1. `git switch -c feat/<modulo>-<descripcion>` (ej. `feat/crm-kanban-drag`)
2. Commits pequeños: `feat(crm): …`, `fix(whatsapp): …`, `chore(db): …`
3. `npm run lint && npm run typecheck` antes de subir
4. PR a `main` → la CI corre lint/typecheck/build y Vercel crea un preview
5. Otra persona revisa → merge → Vercel despliega a producción

## Base de datos
- Nunca cambies el esquema desde el dashboard de Supabase.
- `npm run db:new <nombre>` crea una migración → escribe el SQL → `npm run db:push` (o pídeselo a Claude con el MCP de Supabase).
- Regenera tipos: `npm run db:types` y súbelos en el mismo PR.
- Toda tabla nueva: columna `workspace_id`, índice y políticas RLS (ver migración 007 como patrón).

## Reparto sugerido por módulos
Para no pisarse, cada persona toma un módulo (carpeta `src/app/w/[workspace]/<modulo>` + su `src/lib/integrations/<x>`).
Las migraciones se numeran por fecha-hora, así no chocan.
