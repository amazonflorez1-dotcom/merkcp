-- MERKCP · 007 · RLS homogénea para todas las tablas con workspace_id
-- viewer: leer · editor: crear/editar · admin: borrar. Staff de agencia: todo.
do $$
declare t text;
begin
  foreach t in array array[
    'contacts', 'pipelines', 'pipeline_stages', 'deals', 'activities',
    'email_templates', 'email_campaigns', 'email_messages',
    'whatsapp_templates', 'whatsapp_conversations', 'whatsapp_messages',
    'landing_pages', 'form_submissions', 'stores', 'product_categories', 'products',
    'orders', 'order_items', 'payments',
    'analytics_events', 'ad_spend', 'marketing_goals'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%1$s: ver" on public.%1$I for select to authenticated using (public.has_workspace_role(workspace_id, ''viewer''))', t);
    execute format('create policy "%1$s: crear" on public.%1$I for insert to authenticated with check (public.has_workspace_role(workspace_id, ''editor''))', t);
    execute format('create policy "%1$s: editar" on public.%1$I for update to authenticated using (public.has_workspace_role(workspace_id, ''editor'')) with check (public.has_workspace_role(workspace_id, ''editor''))', t);
    execute format('create policy "%1$s: borrar" on public.%1$I for delete to authenticated using (public.has_workspace_role(workspace_id, ''admin''))', t);
  end loop;
end $$;

-- Lectura pública (visitantes anónimos) de lo publicado
create policy "landing_pages: público ve publicadas" on public.landing_pages for select to anon
  using (status = 'published');
create policy "stores: público ve activas" on public.stores for select to anon
  using (status = 'active');
create policy "products: público ve activos" on public.products for select to anon
  using (status = 'active' and exists (select 1 from public.stores s where s.id = store_id and s.status = 'active'));
create policy "product_categories: público ve" on public.product_categories for select to anon
  using (exists (select 1 from public.stores s where s.id = store_id and s.status = 'active'));
-- Eventos, formularios y pedidos públicos entran por API routes con service role (validados en servidor).
