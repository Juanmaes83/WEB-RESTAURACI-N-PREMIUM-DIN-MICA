-- M01 · comprobación de la base de PRODUCCIÓN tras las migraciones (docs/M01-GUION-ENCENDIDO.md, paso B).
-- Solo lee. Son 9 filas. Cada fila debe salir con ok = true; si alguna sale false, parar y avisar antes de seguir.
-- Esperado comprobado el 20/12/2026 en PGlite y en el sandbox: nada para anon, todas las tablas con RLS,
-- y solo restaurant_publish_preview ejecutable por usuarios con sesión.
with
mig as (select count(*) n, max(version) ultima from supabase_migrations.schema_migrations),
sin_rls as (select coalesce(string_agg(c.relname, ' ' order by c.relname), '') v
  from pg_class c join pg_namespace s on s.oid = c.relnamespace
  where s.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
tablas_anon as (select coalesce(string_agg(distinct table_name, ' '), '') v
  from information_schema.role_table_grants where table_schema = 'public' and grantee = 'anon'),
func_anon as (select coalesce(string_agg(p.proname, ' ' order by p.proname), '') v
  from pg_proc p join pg_namespace s on s.oid = p.pronamespace
  where s.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')),
func_auth as (select coalesce(string_agg(p.proname, ' ' order by p.proname), '') v
  from pg_proc p join pg_namespace s on s.oid = p.pronamespace
  where s.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute')),
definer as (select coalesce(string_agg(p.proname, ' ' order by p.proname), '') v
  from pg_proc p join pg_namespace s on s.oid = p.pronamespace
  where s.nspname = 'public' and p.prosecdef
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')),
bucket as (select count(*) filter (where not public) privados, count(*) total
  from storage.buckets where id = 'restaurant-drafts'),
clave as (select count(*) n from pg_class c join pg_namespace s on s.oid = c.relnamespace
  where s.nspname = 'public' and c.relkind = 'r' and c.relname in
    ('restaurant_projects','restaurant_preview_publications','orders','staff_roles','restaurant_site_hosts')),
dueno as (select has_column_privilege('service_role', 'public.restaurant_projects', 'owner_id', 'select')
    and has_table_privilege('service_role', 'public.billing_restaurants', 'select') v)
select 'migraciones apuntadas' as comprobacion, mig.n > 0 as ok, mig.n || ' · última ' || coalesce(mig.ultima, '—') as detalle from mig
union all select 'tablas clave presentes', clave.n = 5, clave.n || ' de 5' from clave
union all select 'todas las tablas con RLS', sin_rls.v = '', nullif(sin_rls.v, '') from sin_rls
union all select 'ninguna tabla abierta a anon', tablas_anon.v = '', nullif(tablas_anon.v, '') from tablas_anon
union all select 'ninguna función ejecutable por anon', func_anon.v = '', nullif(func_anon.v, '') from func_anon
union all select 'solo publicar es ejecutable con sesión', func_auth.v = 'restaurant_publish_preview', func_auth.v from func_auth
union all select 'funciones privilegiadas con search_path fijo', definer.v = '', nullif(definer.v, '') from definer
union all select 'almacén de fotos privado', bucket.total = 1 and bucket.privados = 1, bucket.privados || ' privado de ' || bucket.total from bucket
union all select 'el servidor puede leer el dueño del local', dueno.v, null from dueno;
