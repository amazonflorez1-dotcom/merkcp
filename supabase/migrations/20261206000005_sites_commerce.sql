-- MERKCP · 005 · Landing pages, tiendas, productos, pedidos y pagos

create table public.landing_pages (
  id                     uuid primary key default gen_random_uuid(),
  workspace_id           uuid not null references public.workspaces (id) on delete cascade,
  title                  text not null,
  slug                   text not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  custom_domain          text unique,
  status                 text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  content                jsonb not null default '{"blocks": []}'::jsonb,  -- bloques del constructor
  seo                    jsonb not null default '{}'::jsonb,
  tracking               jsonb not null default '{}'::jsonb,  -- pixel Meta, GA4, GTM
  payment_integration_id uuid references public.integrations (id) on delete set null,
  published_at           timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  unique (workspace_id, slug)
);
create index on public.landing_pages (payment_integration_id);

create table public.form_submissions (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references public.workspaces (id) on delete cascade,
  landing_page_id uuid references public.landing_pages (id) on delete set null,
  contact_id      uuid references public.contacts (id) on delete set null,
  data            jsonb not null,
  utm             jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now()
);
create index on public.form_submissions (workspace_id, created_at desc);
create index on public.form_submissions (landing_page_id);
create index on public.form_submissions (contact_id);

create table public.stores (
  id                     uuid primary key default gen_random_uuid(),
  workspace_id           uuid not null references public.workspaces (id) on delete cascade,
  name                   text not null,
  slug                   text not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  custom_domain          text unique,
  currency               text not null default 'COP',
  status                 text not null default 'draft' check (status in ('draft', 'active', 'paused')),
  settings               jsonb not null default '{}'::jsonb,  -- envíos, impuestos, tema
  payment_integration_id uuid references public.integrations (id) on delete set null,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  unique (workspace_id, slug)
);
create index on public.stores (payment_integration_id);

create table public.product_categories (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  store_id     uuid not null references public.stores (id) on delete cascade,
  name         text not null,
  slug         text not null,
  position     int not null default 0,
  unique (store_id, slug)
);
create index on public.product_categories (workspace_id);

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  workspace_id     uuid not null references public.workspaces (id) on delete cascade,
  store_id         uuid not null references public.stores (id) on delete cascade,
  category_id      uuid references public.product_categories (id) on delete set null,
  name             text not null,
  slug             text not null,
  description      text,
  price            numeric(14, 2) not null default 0 check (price >= 0),
  compare_at_price numeric(14, 2),
  sku              text,
  stock            int,                -- null = sin control de inventario
  images           jsonb not null default '[]'::jsonb,  -- rutas en Storage bucket "products"
  is_digital       boolean not null default false,
  status           text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (store_id, slug)
);
create index on public.products (workspace_id);
create index on public.products (category_id);

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references public.workspaces (id) on delete cascade,
  store_id        uuid references public.stores (id) on delete set null,
  landing_page_id uuid references public.landing_pages (id) on delete set null,
  contact_id      uuid references public.contacts (id) on delete set null,
  number          bigint generated always as identity,
  status          text not null default 'pending'
                  check (status in ('pending', 'paid', 'fulfilled', 'cancelled', 'refunded')),
  subtotal        numeric(14, 2) not null default 0,
  discount        numeric(14, 2) not null default 0,
  shipping        numeric(14, 2) not null default 0,
  total           numeric(14, 2) not null default 0,
  currency        text not null default 'COP',
  customer        jsonb not null default '{}'::jsonb,
  utm             jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.orders (workspace_id, created_at desc);
create index on public.orders (store_id);
create index on public.orders (landing_page_id);
create index on public.orders (contact_id);

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  order_id     uuid not null references public.orders (id) on delete cascade,
  product_id   uuid references public.products (id) on delete set null,
  name         text not null,
  unit_price   numeric(14, 2) not null,
  quantity     int not null default 1 check (quantity > 0)
);
create index on public.order_items (order_id);
create index on public.order_items (product_id);
create index on public.order_items (workspace_id);

create table public.payments (
  id                  uuid primary key default gen_random_uuid(),
  workspace_id        uuid not null references public.workspaces (id) on delete cascade,
  order_id            uuid references public.orders (id) on delete set null,
  integration_id      uuid references public.integrations (id) on delete set null,
  provider            public.integration_provider not null,
  provider_payment_id text,
  amount              numeric(14, 2) not null,
  currency            text not null,
  status              text not null default 'pending'
                      check (status in ('pending', 'authorized', 'succeeded', 'failed', 'refunded')),
  raw                 jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  unique (provider, provider_payment_id)
);
create index on public.payments (workspace_id, created_at desc);
create index on public.payments (order_id);
create index on public.payments (integration_id);

create trigger trg_landing_pages_updated before update on public.landing_pages for each row execute function public.set_updated_at();
create trigger trg_stores_updated before update on public.stores for each row execute function public.set_updated_at();
create trigger trg_products_updated before update on public.products for each row execute function public.set_updated_at();
create trigger trg_orders_updated before update on public.orders for each row execute function public.set_updated_at();

-- Storage: imágenes de productos y assets de landings, por carpeta = workspace_id
insert into storage.buckets (id, name, public) values ('products', 'products', true), ('site-assets', 'site-assets', true)
on conflict (id) do nothing;

create policy "storage: miembros suben a su workspace" on storage.objects for insert to authenticated
  with check (bucket_id in ('products', 'site-assets')
              and public.has_workspace_role(((storage.foldername(name))[1])::uuid, 'editor'));
create policy "storage: miembros actualizan su workspace" on storage.objects for update to authenticated
  using (bucket_id in ('products', 'site-assets')
         and public.has_workspace_role(((storage.foldername(name))[1])::uuid, 'editor'));
create policy "storage: miembros borran su workspace" on storage.objects for delete to authenticated
  using (bucket_id in ('products', 'site-assets')
         and public.has_workspace_role(((storage.foldername(name))[1])::uuid, 'editor'));
