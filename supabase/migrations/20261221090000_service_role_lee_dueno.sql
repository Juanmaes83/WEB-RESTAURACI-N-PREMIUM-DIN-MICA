-- M01 · el servidor (service_role) lee el dueño del local en /api/connect (Cobros de Studio).
-- server/billing-store-supabase.mjs getRestaurant() lee por PostgREST, no por RPC:
--   restaurant_projects (id, owner_id) y billing_restaurants.
-- El sandbox, más antiguo, daba a service_role todos los permisos de tabla por defecto; la base de
-- Producción (creada el 21/12/2026) no: sus privilegios por defecto en public solo dan Dxtm, y el
-- servidor recibía 403 al pulsar «Conectar con Stripe». Solo lectura y solo lo que se usa.
grant select (id, owner_id) on public.restaurant_projects to service_role;
grant select on public.billing_restaurants to service_role;
