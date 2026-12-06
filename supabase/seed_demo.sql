-- MERKCP · Datos de demostración (cliente "Cliente Demo", slug: demo)
-- Idempotente: borra y recrea el workspace demo. Ejecutar en el SQL Editor o con el MCP de Supabase.
do $$
declare
  ws uuid; pl uuid; st uuid[]; store uuid; lp uuid; wa uuid; em uuid;
  c uuid[]; i int; d date; camp text; src text; sess text;
begin
  delete from public.workspaces where slug = 'demo';
  insert into public.workspaces (name, slug, plan, brand)
  values ('Cliente Demo', 'demo', 'pro', '{"primary":"#4f46e5"}') returning id into ws;

  -- Pipeline
  insert into public.pipelines (workspace_id, name, is_default) values (ws, 'Ventas', true) returning id into pl;
  with s as (
    insert into public.pipeline_stages (workspace_id, pipeline_id, name, position, win_probability, is_won, is_lost)
    select ws, pl, n, ord - 1, p, n = 'Ganado', n = 'Perdido'
    from unnest(array['Nuevo','Contactado','Propuesta','Negociación','Ganado','Perdido'], array[10,25,50,75,100,0]) with ordinality as t(n, p, ord)
    returning id, position)
  select array_agg(id order by position) into st from s;

  -- Contactos
  with ins as (
    insert into public.contacts (workspace_id, first_name, last_name, email, phone, company, lifecycle_stage, source, tags, email_opt_in, whatsapp_opt_in, created_at)
    select ws, fn, ln, lower(fn || '.' || ln || g || '@ejemplo.com'), '+57300' || lpad((1000000 + g * 7919)::text, 7, '0'),
           (array['Café Andino','Moda Urbana','Clínica Sonrisa','Inmobiliaria Norte','Gym Pro'])[1 + g % 5],
           (array['lead','lead','mql','sql','customer'])[1 + g % 5],
           (array['landing:promo-navidad','whatsapp','tienda','manual','landing:promo-navidad'])[1 + g % 5],
           case when g % 3 = 0 then array['vip'] else array['newsletter'] end, true, g % 2 = 0,
           now() - (g || ' days')::interval
    from generate_series(1, 30) g,
         lateral (select (array['Ana','Carlos','Laura','Andrés','Valentina','Juan','Camila','Diego','Sofía','Mateo'])[1 + g % 10] fn,
                         (array['Gómez','Rodríguez','Martínez','López','García','Pérez','Sánchez','Ramírez'])[1 + g % 8] ln) n
    returning id)
  select array_agg(id) into c from ins;

  -- Oportunidades
  for i in 1..10 loop
    insert into public.deals (workspace_id, pipeline_id, stage_id, contact_id, title, value, currency)
    values (ws, pl, st[1 + i % 6], c[i], 'Plan ' || (array['Básico','Pro','Empresa'])[1 + i % 3] || ' · ' || i, (1 + i % 3) * 850000, 'COP');
  end loop;
  insert into public.activities (workspace_id, contact_id, type, body)
  select ws, c[g], (array['note','call','whatsapp','email'])[1 + g % 4], 'Seguimiento #' || g from generate_series(1, 8) g;

  -- Landing publicada
  insert into public.landing_pages (workspace_id, title, slug, status, published_at, content, seo)
  values (ws, 'Promo Navidad', 'promo-navidad', 'published', now(),
    '{"blocks":[{"type":"hero","title":"Promo de Navidad: 30% en todos los planes","subtitle":"Solo hasta el 24 de diciembre. Déjanos tus datos y te contactamos por WhatsApp.","cta":"Quiero la promo"},{"type":"features","items":[{"title":"Atención por WhatsApp","text":"Respuesta en menos de 1 hora."},{"title":"Pago seguro","text":"Tarjeta, PSE o Nequi."},{"title":"Sin permanencia","text":"Cancela cuando quieras."}]},{"type":"form","fields":["first_name","email","phone"],"submitLabel":"Quiero mi descuento"}]}',
    '{"title":"Promo Navidad · Cliente Demo","description":"30% de descuento en todos los planes"}')
  returning id into lp;
  insert into public.landing_pages (workspace_id, title, slug, status) values (ws, 'Lanzamiento 2027', 'lanzamiento-2027', 'draft');

  -- Tienda
  insert into public.stores (workspace_id, name, slug, status, currency) values (ws, 'Tienda Demo', 'tienda', 'active', 'COP') returning id into store;
  insert into public.products (workspace_id, store_id, name, slug, price, stock, status, description)
  values (ws, store, 'Café de origen 500 g', 'cafe-500', 42000, 120, 'active', 'Tostión media, notas a panela'),
         (ws, store, 'Taza cerámica', 'taza', 35000, 40, 'active', null),
         (ws, store, 'Kit barista', 'kit-barista', 189000, 12, 'active', 'Prensa francesa + molino'),
         (ws, store, 'Suscripción mensual', 'suscripcion', 79000, null, 'active', 'Envío cada mes'),
         (ws, store, 'Gift card $100.000', 'gift-100', 100000, null, 'draft', null);
  for i in 1..12 loop
    insert into public.orders (workspace_id, store_id, contact_id, status, subtotal, total, currency, created_at, utm)
    values (ws, store, c[i], (array['paid','paid','fulfilled','pending'])[1 + i % 4], 42000 * (1 + i % 4), 42000 * (1 + i % 4), 'COP',
            now() - (i * 2 || ' days')::interval, jsonb_build_object('utm_campaign', (array['navidad-meta','navidad-google','newsletter-dic'])[1 + i % 3]));
  end loop;

  -- Conexiones (sin credenciales reales)
  insert into public.integrations (workspace_id, provider, status, config)
  values (ws, 'whatsapp_cloud', 'pending', '{"display_phone":"+57 300 000 0000"}') returning id into wa;
  insert into public.integrations (workspace_id, provider, status, config)
  values (ws, 'resend', 'pending', '{"from_email":"hola@clientedemo.com","from_name":"Cliente Demo"}') returning id into em;

  for i in 1..6 loop
    insert into public.whatsapp_conversations (workspace_id, integration_id, contact_id, wa_id, status, last_message_at, unread_count)
    values (ws, wa, c[i], '57300' || lpad((1000000 + i * 7919)::text, 7, '0'), (array['open','pending','closed'])[1 + i % 3], now() - (i || ' hours')::interval, i % 3);
  end loop;

  insert into public.email_campaigns (workspace_id, integration_id, name, subject, status, sent_at, utm_campaign)
  values (ws, em, 'Newsletter diciembre', '🎄 Tu regalo de Navidad está aquí', 'sent', now() - interval '3 days', 'newsletter-dic'),
         (ws, em, 'Recordatorio carrito', '¿Olvidaste algo?', 'draft', null, 'carrito');

  -- Analítica: 30 días de eventos
  for d in select generate_series(current_date - 29, current_date, interval '1 day')::date loop
    for i in 1..(40 + (extract(dow from d)::int * 6)) loop
      camp := (array['navidad-meta','navidad-google','newsletter-dic', null])[1 + (i % 4)];
      src  := case camp when 'navidad-meta' then 'facebook' when 'navidad-google' then 'google' when 'newsletter-dic' then 'email' else null end;
      sess := md5(d::text || i);
      insert into public.analytics_events (workspace_id, channel, event_name, entity_type, entity_id, session_id, utm_source, utm_medium, utm_campaign, device, country, occurred_at)
      values (ws, 'web', 'page_view', 'landing_page', lp, sess, src, case when src = 'email' then 'email' when src is null then null else 'cpc' end, camp,
              case when i % 3 = 0 then 'desktop' else 'mobile' end, 'CO', d + (i * interval '7 minutes'));
      if i % 9 = 0 then
        insert into public.analytics_events (workspace_id, channel, event_name, entity_type, entity_id, session_id, utm_source, utm_campaign, occurred_at)
        values (ws, 'web', 'lead', 'landing_page', lp, sess, src, camp, d + (i * interval '7 minutes') + interval '2 minutes');
      end if;
      if i % 13 = 0 then
        insert into public.analytics_events (workspace_id, channel, event_name, session_id, utm_source, utm_campaign, value, currency, occurred_at)
        values (ws, 'store', 'purchase', sess, src, camp, 42000 * (1 + i % 4), 'COP', d + (i * interval '7 minutes') + interval '10 minutes');
      end if;
    end loop;
    insert into public.analytics_events (workspace_id, channel, event_name, utm_campaign, occurred_at)
    select ws, 'email', e, 'newsletter-dic', d + interval '10 hours' from unnest(array['email_open','email_open','email_open','email_click']) e;
    insert into public.analytics_events (workspace_id, channel, event_name, occurred_at)
    select ws, 'whatsapp', 'wa_message_in', d + (g * interval '1 hour') from generate_series(1, 5) g;
    insert into public.ad_spend (workspace_id, date, platform, campaign, spend, impressions, clicks)
    values (ws, d, 'meta', 'navidad-meta', 85000, 12000, 310), (ws, d, 'google', 'navidad-google', 60000, 5400, 190);
  end loop;

  insert into public.marketing_goals (workspace_id, metric, target, period_start, period_end)
  values (ws, 'leads', 400, date_trunc('month', current_date), (date_trunc('month', current_date) + interval '1 month - 1 day')::date),
         (ws, 'revenue', 15000000, date_trunc('month', current_date), (date_trunc('month', current_date) + interval '1 month - 1 day')::date);
end $$;
