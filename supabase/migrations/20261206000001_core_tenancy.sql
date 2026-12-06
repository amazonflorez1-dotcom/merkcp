-- MERKCP · 001 · Núcleo multi-tenant
-- Cada CLIENTE de la agencia = un "workspace". Los usuarios del cliente entran a su
-- portal como workspace_members; el equipo de la agencia (is_agency_staff) ve todos.

create type public.workspace_role as enum ('owner', 'admin', 'editor', 'viewer');

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  full_name       text,
  avatar_url      text,
  is_agency_staff boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  logo_url    text,
  brand       jsonb not null default '{}'::jsonb,       -- colores, tipografías, etc.
  plan        text not null default 'starter',
  status      text not null default 'active' check (status in ('active', 'paused', 'archived')),
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  role         public.workspace_role not null default 'viewer',
  created_at   timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index on public.workspace_members (user_id);

create table public.workspace_invitations (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  email        text not null,
  role         public.workspace_role not null default 'editor',
  token        text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  invited_by   uuid references auth.users (id) on delete set null,
  expires_at   timestamptz not null default now() + interval '7 days',
  accepted_at  timestamptz,
  created_at   timestamptz not null default now()
);
create index on public.workspace_invitations (workspace_id);

-- ---------- Helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create or replace function public.role_rank(r public.workspace_role)
returns int language sql immutable set search_path = '' as $$
  select case r when 'owner' then 4 when 'admin' then 3 when 'editor' then 2 else 1 end
$$;

create or replace function public.is_agency_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_agency_staff from public.profiles p where p.id = (select auth.uid())), false)
$$;

-- ¿El usuario actual tiene al menos `min_role` en el workspace? (staff de agencia: siempre sí)
create or replace function public.has_workspace_role(ws uuid, min_role public.workspace_role default 'viewer')
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_agency_staff() or exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
      and public.role_rank(m.role) >= public.role_rank(min_role)
  )
$$;

-- Perfil automático al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Quien crea un workspace queda como owner
create or replace function public.handle_new_workspace()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null then
    insert into public.workspace_members (workspace_id, user_id, role)
    values (new.id, (select auth.uid()), 'owner') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_workspace_created after insert on public.workspaces
  for each row execute function public.handle_new_workspace();

create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_workspaces_updated before update on public.workspaces for each row execute function public.set_updated_at();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invitations enable row level security;

create policy "profiles: ver el propio o staff" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_agency_staff());
create policy "profiles: editar el propio" on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and is_agency_staff = public.is_agency_staff());  -- nadie se auto-promueve a staff

create policy "workspaces: miembros ven" on public.workspaces for select to authenticated
  using (public.has_workspace_role(id, 'viewer'));
create policy "workspaces: solo staff crea" on public.workspaces for insert to authenticated
  with check (public.is_agency_staff());
create policy "workspaces: admins editan" on public.workspaces for update to authenticated
  using (public.has_workspace_role(id, 'admin'));
create policy "workspaces: solo staff borra" on public.workspaces for delete to authenticated
  using (public.is_agency_staff());

create policy "members: miembros ven" on public.workspace_members for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));
create policy "members: admins gestionan" on public.workspace_members for all to authenticated
  using (public.has_workspace_role(workspace_id, 'admin'))
  with check (public.has_workspace_role(workspace_id, 'admin'));

create policy "invitations: admins gestionan" on public.workspace_invitations for all to authenticated
  using (public.has_workspace_role(workspace_id, 'admin'))
  with check (public.has_workspace_role(workspace_id, 'admin'));
