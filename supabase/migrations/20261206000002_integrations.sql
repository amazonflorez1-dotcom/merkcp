-- MERKCP · 002 · Conexiones por cliente (WhatsApp, Resend, pasarelas de pago, Notion)
-- La config pública vive en `integrations`; las credenciales cifradas en
-- `integration_secrets`, que NO tiene políticas: solo el service role (servidor) la lee.

create type public.integration_provider as enum (
  'whatsapp_cloud', 'resend', 'stripe', 'mercadopago', 'wompi', 'paypal', 'notion', 'meta_ads', 'google_ads'
);
create type public.integration_status as enum ('pending', 'connected', 'error', 'disabled');

create table public.integrations (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references public.workspaces (id) on delete cascade,
  provider        public.integration_provider not null,
  display_name    text not null default 'Principal',
  status          public.integration_status not null default 'pending',
  config          jsonb not null default '{}'::jsonb,  -- p.ej. phone_number_id, waba_id, from_email, dominio
  last_checked_at timestamptz,
  last_error      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (workspace_id, provider, display_name)
);
create index on public.integrations (workspace_id);

create table public.integration_secrets (
  integration_id uuid primary key references public.integrations (id) on delete cascade,
  workspace_id   uuid not null references public.workspaces (id) on delete cascade,
  ciphertext     text not null,   -- AES-256-GCM, clave en ENCRYPTION_KEY (ver src/lib/crypto.ts)
  updated_at     timestamptz not null default now()
);

create index on public.integration_secrets (workspace_id);

create trigger trg_integrations_updated before update on public.integrations for each row execute function public.set_updated_at();

alter table public.integrations enable row level security;
alter table public.integration_secrets enable row level security;  -- sin políticas = solo service role

create policy "integrations: miembros ven" on public.integrations for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));
create policy "integrations: admins gestionan" on public.integrations for all to authenticated
  using (public.has_workspace_role(workspace_id, 'admin'))
  with check (public.has_workspace_role(workspace_id, 'admin'));
