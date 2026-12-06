-- MERKCP · 006 · Analítica de marketing por cliente
-- Eventos crudos (tracking de landings/tienda/email/whatsapp) + inversión publicitaria
-- + vistas agregadas para dashboards (CAC, ROAS, conversión por canal/campaña).

create table public.analytics_events (
  id           bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  event_name   text not null,   -- page_view, lead, add_to_cart, purchase, email_open, email_click, wa_message...
  channel      text not null default 'web' check (channel in ('web', 'store', 'email', 'whatsapp', 'crm', 'ads')),
  entity_type  text,            -- landing_page | product | email_campaign | ...
  entity_id    uuid,
  contact_id   uuid references public.contacts (id) on delete set null,
  anonymous_id text,
  session_id   text,
  url          text,
  referrer     text,
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  utm_content  text,
  utm_term     text,
  device       text,
  country      text,
  value        numeric(14, 2),
  currency     text,
  properties   jsonb not null default '{}'::jsonb,
  occurred_at  timestamptz not null default now()
);
create index on public.analytics_events (workspace_id, occurred_at desc);
create index on public.analytics_events (workspace_id, event_name, occurred_at desc);
create index on public.analytics_events (workspace_id, utm_campaign);
create index on public.analytics_events (contact_id);

create table public.ad_spend (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  date         date not null,
  platform     text not null check (platform in ('meta', 'google', 'tiktok', 'linkedin', 'other')),
  campaign     text not null,
  spend        numeric(14, 2) not null default 0,
  impressions  bigint not null default 0,
  clicks       bigint not null default 0,
  currency     text not null default 'COP',
  unique (workspace_id, date, platform, campaign)
);

create table public.marketing_goals (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  metric       text not null check (metric in ('leads', 'revenue', 'orders', 'cac', 'roas', 'conversion_rate')),
  target       numeric(14, 2) not null,
  period_start date not null,
  period_end   date not null
);
create index on public.marketing_goals (workspace_id);

-- Métricas diarias por canal/campaña (respetan RLS del usuario: security_invoker)
create view public.marketing_daily_metrics with (security_invoker = on) as
select
  e.workspace_id,
  (e.occurred_at at time zone 'America/Bogota')::date             as day,
  e.channel,
  coalesce(e.utm_source, '(directo)')                             as utm_source,
  coalesce(e.utm_campaign, '(sin campaña)')                       as utm_campaign,
  count(*) filter (where e.event_name = 'page_view')              as page_views,
  count(distinct e.session_id) filter (where e.event_name = 'page_view') as sessions,
  count(*) filter (where e.event_name = 'lead')                   as leads,
  count(*) filter (where e.event_name = 'add_to_cart')            as add_to_carts,
  count(*) filter (where e.event_name = 'purchase')               as purchases,
  coalesce(sum(e.value) filter (where e.event_name = 'purchase'), 0) as revenue,
  count(*) filter (where e.event_name = 'email_open')             as email_opens,
  count(*) filter (where e.event_name = 'email_click')            as email_clicks,
  count(*) filter (where e.event_name = 'wa_message_in')          as whatsapp_inbound
from public.analytics_events e
group by 1, 2, 3, 4, 5;

-- Rendimiento por campaña con inversión: CAC y ROAS
create view public.campaign_performance with (security_invoker = on) as
with ev as (
  select workspace_id, utm_campaign as campaign,
         count(*) filter (where event_name = 'lead') as leads,
         count(*) filter (where event_name = 'purchase') as purchases,
         coalesce(sum(value) filter (where event_name = 'purchase'), 0) as revenue
  from public.analytics_events where utm_campaign is not null group by 1, 2
), sp as (
  select workspace_id, campaign, sum(spend) as spend, sum(impressions) as impressions, sum(clicks) as clicks
  from public.ad_spend group by 1, 2
)
select coalesce(ev.workspace_id, sp.workspace_id) as workspace_id,
       coalesce(ev.campaign, sp.campaign)         as campaign,
       coalesce(sp.spend, 0) as spend, coalesce(sp.impressions, 0) as impressions, coalesce(sp.clicks, 0) as clicks,
       coalesce(ev.leads, 0) as leads, coalesce(ev.purchases, 0) as purchases, coalesce(ev.revenue, 0) as revenue,
       case when coalesce(ev.purchases, 0) > 0 then round(sp.spend / ev.purchases, 2) end as cac,
       case when coalesce(sp.spend, 0) > 0 then round(ev.revenue / sp.spend, 2) end       as roas,
       case when coalesce(sp.clicks, 0) > 0 then round(100.0 * ev.leads / sp.clicks, 2) end as lead_rate_pct
from ev full outer join sp on ev.workspace_id = sp.workspace_id and ev.campaign = sp.campaign;
