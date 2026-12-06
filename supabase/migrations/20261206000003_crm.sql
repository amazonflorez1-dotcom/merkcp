-- MERKCP · 003 · CRM

create table public.contacts (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references public.workspaces (id) on delete cascade,
  first_name      text,
  last_name       text,
  email           text,
  phone           text,          -- E.164, p.ej. +573001234567
  company         text,
  lifecycle_stage text not null default 'lead'
                  check (lifecycle_stage in ('subscriber', 'lead', 'mql', 'sql', 'customer', 'churned')),
  source          text,          -- landing, tienda, whatsapp, import, manual...
  utm             jsonb not null default '{}'::jsonb,
  tags            text[] not null default '{}',
  custom_fields   jsonb not null default '{}'::jsonb,
  email_opt_in    boolean not null default false,
  whatsapp_opt_in boolean not null default false,
  owner_id        uuid references auth.users (id) on delete set null,
  last_activity_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index contacts_ws_email_uq on public.contacts (workspace_id, lower(email)) where email is not null;
create unique index contacts_ws_phone_uq on public.contacts (workspace_id, phone) where phone is not null;
create index on public.contacts (workspace_id, created_at desc);
create index on public.contacts using gin (tags);

create table public.pipelines (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name         text not null,
  is_default   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index on public.pipelines (workspace_id);

create table public.pipeline_stages (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  pipeline_id  uuid not null references public.pipelines (id) on delete cascade,
  name         text not null,
  position     int not null default 0,
  win_probability int not null default 0 check (win_probability between 0 and 100),
  is_won       boolean not null default false,
  is_lost      boolean not null default false
);
create index on public.pipeline_stages (pipeline_id, position);
create index on public.pipeline_stages (workspace_id);

create table public.deals (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  pipeline_id  uuid not null references public.pipelines (id) on delete cascade,
  stage_id     uuid not null references public.pipeline_stages (id) on delete restrict,
  contact_id   uuid references public.contacts (id) on delete set null,
  title        text not null,
  value        numeric(14, 2) not null default 0,
  currency     text not null default 'COP',
  expected_close_date date,
  owner_id     uuid references auth.users (id) on delete set null,
  closed_at    timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.deals (workspace_id, stage_id);
create index on public.deals (contact_id);
create index on public.deals (pipeline_id);
create index on public.deals (stage_id);

create table public.activities (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  contact_id   uuid references public.contacts (id) on delete cascade,
  deal_id      uuid references public.deals (id) on delete cascade,
  type         text not null check (type in ('note', 'call', 'meeting', 'task', 'email', 'whatsapp', 'system')),
  body         text,
  due_at       timestamptz,
  completed_at timestamptz,
  created_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index on public.activities (workspace_id, created_at desc);
create index on public.activities (contact_id);
create index on public.activities (deal_id);

create trigger trg_contacts_updated before update on public.contacts for each row execute function public.set_updated_at();
create trigger trg_deals_updated before update on public.deals for each row execute function public.set_updated_at();
