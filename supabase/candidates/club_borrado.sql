-- C5 · Candidata, sin aplicar en ningún sitio (29/12/2026). Ver docs/TARJETA-DE-SELLOS.md
-- Al borrar su cuenta, o al anonimizarla a los 24 meses, el cliente pierde también sus puntos y sus sellos de ese local.
-- Hoy customer_erase quita el perfil pero deja sus movimientos en reward_moves, y los sellos dicen qué días vino.
-- Solo añade un disparador sobre customers; no cambia ninguna función ni ninguna tabla.
create function public.customers_forget_club() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.reward_moves where restaurant_id = old.restaurant_id and user_id = old.user_id;
  return old;
end $$;
revoke execute on function public.customers_forget_club() from public, anon, authenticated;
create trigger customers_forget_club after delete on public.customers for each row execute function public.customers_forget_club();
