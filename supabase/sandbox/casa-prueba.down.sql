-- Retira Casa Prueba (sandbox) y todo lo que el ensayo haya creado a su nombre. SOLO en el sandbox.
-- Orden: presupuestos y pedidos → historial → publicaciones → proyecto.
delete from public.quotes where restaurant_id='e5a13000-2312-4000-8000-00000000ca5a';
delete from public.restaurant_revision_log where project_id='e5a13000-2312-4000-8000-00000000ca5a';
delete from public.restaurant_preview_publications where project_id='e5a13000-2312-4000-8000-00000000ca5a';
delete from public.restaurant_projects where id='e5a13000-2312-4000-8000-00000000ca5a';
