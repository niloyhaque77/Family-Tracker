-- Add the live FamilyPort notice board to an existing online database.
begin;

create table if not exists public.fp_online_notices (
  id uuid primary key default gen_random_uuid(),
  member_name text not null check (length(trim(member_name)) between 1 and 80),
  title text not null check (length(trim(title)) between 1 and 120),
  notice_text text not null check (length(trim(notice_text)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists fp_online_notices_created_idx
  on public.fp_online_notices (created_at desc);

alter table public.fp_online_notices enable row level security;
revoke all on table public.fp_online_notices from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select, insert on table public.fp_online_notices to anon, authenticated;

drop policy if exists fp_online_notices_read on public.fp_online_notices;
create policy fp_online_notices_read on public.fp_online_notices
  for select to anon, authenticated using (true);
drop policy if exists fp_online_notices_insert on public.fp_online_notices;
create policy fp_online_notices_insert on public.fp_online_notices
  for insert to anon, authenticated with check (true);

do $publication$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_catalog.pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'fp_online_notices'
     ) then
    execute 'alter publication supabase_realtime add table public.fp_online_notices';
  end if;
end;
$publication$;

commit;
