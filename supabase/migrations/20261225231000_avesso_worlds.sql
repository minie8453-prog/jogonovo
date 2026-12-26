-- Cada linha é uma fotografia consistente do mapa, dos baús e das mochilas.
create table public.avesso_worlds (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 world_id uuid not null,
 revision integer not null default 1 check (revision > 0),
 title text not null check (char_length(title) between 1 and 64),
 state jsonb not null check (
  jsonb_typeof(state) = 'object' and state ?& array['p','base','seed','day','cut']
  and octet_length(state::text) <= 5000000
 ),
 saved_at timestamptz not null default now(),
 primary key (owner_id,world_id)
);
alter table public.avesso_worlds enable row level security;
revoke all on public.avesso_worlds from public, anon, authenticated;
grant select,insert on public.avesso_worlds to authenticated;
grant update (state,title,revision,saved_at) on public.avesso_worlds to authenticated;
create policy read_own on public.avesso_worlds for select to authenticated
 using ((select auth.uid())=owner_id);
create policy create_own on public.avesso_worlds for insert to authenticated
 with check ((select auth.uid())=owner_id);
create policy update_own on public.avesso_worlds for update to authenticated
 using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
