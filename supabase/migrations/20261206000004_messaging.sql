-- MERKCP · 004 · Email marketing (Resend) y WhatsApp Cloud API

create table public.email_templates (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name         text not null,
  subject      text not null,
  preheader    text,
  html         text not null default '',
  design       jsonb not null default '{}'::jsonb,   -- JSON del editor (bloques)
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.email_templates (workspace_id);

create table public.email_campaigns (
  id             uuid primary key default gen_random_uuid(),
  workspace_id   uuid not null references public.workspaces (id) on delete cascade,
  integration_id uuid references public.integrations (id) on delete set null,  -- remitente Resend
  template_id    uuid references public.email_templates (id) on delete set null,
  name           text not null,
  subject        text not null,
  from_name      text,
  from_email     text,
  audience       jsonb not null default '{}'::jsonb,  -- filtro: tags, lifecycle_stage, etc.
  status         text not null default 'draft'
                 check (status in ('draft', 'scheduled', 'sending', 'sent', 'failed', 'cancelled')),
  scheduled_at   timestamptz,
  sent_at        timestamptz,
  utm_campaign   text,
  created_by     uuid references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.email_campaigns (workspace_id, created_at desc);
create index on public.email_campaigns (integration_id);
create index on public.email_campaigns (template_id);

create table public.email_messages (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references public.workspaces (id) on delete cascade,
  campaign_id   uuid references public.email_campaigns (id) on delete cascade,
  contact_id    uuid references public.contacts (id) on delete set null,
  to_email      text not null,
  resend_id     text unique,
  status        text not null default 'queued'
                check (status in ('queued', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'complained', 'failed')),
  sent_at       timestamptz,
  delivered_at  timestamptz,
  opened_at     timestamptz,
  clicked_at    timestamptz,
  bounced_at    timestamptz,
  created_at    timestamptz not null default now()
);
create index on public.email_messages (workspace_id, campaign_id);
create index on public.email_messages (campaign_id);
create index on public.email_messages (contact_id);

create table public.whatsapp_templates (
  id             uuid primary key default gen_random_uuid(),
  workspace_id   uuid not null references public.workspaces (id) on delete cascade,
  integration_id uuid not null references public.integrations (id) on delete cascade,
  name           text not null,
  language       text not null default 'es',
  category       text not null default 'MARKETING' check (category in ('MARKETING', 'UTILITY', 'AUTHENTICATION')),
  status         text not null default 'PENDING',
  components     jsonb not null default '[]'::jsonb,
  meta_template_id text,
  created_at     timestamptz not null default now(),
  unique (integration_id, name, language)
);
create index on public.whatsapp_templates (workspace_id);

create table public.whatsapp_conversations (
  id               uuid primary key default gen_random_uuid(),
  workspace_id     uuid not null references public.workspaces (id) on delete cascade,
  integration_id   uuid not null references public.integrations (id) on delete cascade,
  contact_id       uuid references public.contacts (id) on delete set null,
  wa_id            text not null,  -- número del contacto
  status           text not null default 'open' check (status in ('open', 'pending', 'closed')),
  assigned_to      uuid references auth.users (id) on delete set null,
  last_message_at  timestamptz,
  window_expires_at timestamptz,   -- ventana de 24 h de Meta
  unread_count     int not null default 0,
  created_at       timestamptz not null default now(),
  unique (integration_id, wa_id)
);
create index on public.whatsapp_conversations (workspace_id, last_message_at desc);
create index on public.whatsapp_conversations (contact_id);

create table public.whatsapp_messages (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references public.workspaces (id) on delete cascade,
  conversation_id uuid not null references public.whatsapp_conversations (id) on delete cascade,
  direction       text not null check (direction in ('inbound', 'outbound')),
  wa_message_id   text unique,
  type            text not null default 'text',
  content         jsonb not null default '{}'::jsonb,
  status          text not null default 'queued'
                  check (status in ('queued', 'sent', 'delivered', 'read', 'failed', 'received')),
  error           text,
  sent_by         uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now()
);
create index on public.whatsapp_messages (conversation_id, created_at);
create index on public.whatsapp_messages (workspace_id);

create trigger trg_email_templates_updated before update on public.email_templates for each row execute function public.set_updated_at();
create trigger trg_email_campaigns_updated before update on public.email_campaigns for each row execute function public.set_updated_at();
