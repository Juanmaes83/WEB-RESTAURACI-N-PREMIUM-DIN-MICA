#!/usr/bin/env bash
# PostgreSQL desechable sin puertos publicados, sin conexión a Supabase.
set -euo pipefail
tmp=$(mktemp -d)
container=$(docker run --network none -d -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16)
trap 'docker rm -f "$container" >/dev/null; rm -rf "$tmp"' EXIT
sql(){ docker exec -i "$container" psql -XqAt -v ON_ERROR_STOP=1 -U postgres "$@"; }
for i in {1..60}; do
  if docker exec "$container" pg_isready -U postgres -h 127.0.0.1 >/dev/null; then break; fi
  sleep 1
done
sql <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;
create table public.restaurant_projects(id uuid primary key,owner_id uuid);
SQL
sql < supabase/migrations/20261217140000_domains.sql
sql < supabase/migrations/20261217150000_domain_demo.sql
for n in 1 2; do
  id="00000000-0000-4000-8000-00000000000$n"
  sql -c "insert into public.restaurant_projects values ('$id','$id');
    insert into public.domain_contacts(id,project_id,holder,email) values ('$id','$id','Test','demo@example.invalid')"
done
reserve(){
  local id="00000000-0000-4000-8000-00000000000$1"
  sql -c "begin; set local role service_role;
    select public.domain_demo('$id','$id','reserve','marea.es','$id','$id')->>'status';
    select pg_sleep(1); commit;" > "$tmp/$1"
}
reserve 1 & a=$!
reserve 2 & b=$!
wait "$a"
wait "$b"
test "$(cat "$tmp/1" "$tmp/2" | grep -E '^[0-9]+$' | sort | xargs)" = "200 409"
test "$(sql -c 'select count(*) from public.domains')" = 1
echo 'PASS dos conexiones, una reserva'
