-- Marcha atrás de restaurant_party_songs.sql (B81). CANDIDATA. Borra las canciones pedidas: no hay nada más que perder.
-- No toca la cámara, las voces ni la invitación.
begin;
drop function if exists public.restaurant_party_song_dj(uuid, uuid, text, text), public.restaurant_party_song_do(uuid, uuid, text, text, uuid, uuid, text), public.restaurant_party_song_desk(uuid, uuid, text),
  public.restaurant_party_song_role(uuid, uuid, text), public.restaurant_party_song_drop(uuid, uuid, text, text, uuid), public.restaurant_party_song_ask(uuid, uuid, text, text, uuid, text, text, text),
  public.restaurant_party_song_get(uuid, uuid, text, text), public.restaurant_party_song_now(uuid), public.restaurant_party_song_used(uuid, text), public.restaurant_party_song_list(uuid, uuid), public.restaurant_party_song_ready();
drop table if exists public.restaurant_party_song_wants, public.restaurant_party_songs, public.restaurant_party_songlists;
commit;
