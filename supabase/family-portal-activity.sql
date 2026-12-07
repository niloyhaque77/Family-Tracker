-- Member activity log for the Admin dashboard.
-- Run this in the Supabase SQL editor to enable Admin activity tracking.

create table if not exists public.fp_member_activity_events (
  id bigint generated always as identity primary key,
  session_id uuid not null,
  member_name text not null,
  event_type text not null check (event_type in ('login', 'heartbeat', 'logout')),
  occurred_at timestamptz not null default now(),
  constraint fp_member_activity_events_name check (member_name in ('Niloy', 'Boro Mama', 'Muku', 'Mishu', 'Mitul', 'Ishrat', 'Ammu', 'Maiza')),
  constraint fp_member_activity_events_id_session unique (id, session_id)
);

alter table public.fp_member_activity_events
  drop constraint if exists fp_member_activity_events_name;
alter table public.fp_member_activity_events
  add constraint fp_member_activity_events_name
  check (member_name in ('Niloy', 'Boro Mama', 'Muku', 'Mishu', 'Mitul', 'Ishrat', 'Ammu', 'Maiza'));

create index if not exists fp_member_activity_events_occurred_at_idx
  on public.fp_member_activity_events (occurred_at desc);
create index if not exists fp_member_activity_events_session_idx
  on public.fp_member_activity_events (session_id, occurred_at);

alter table public.fp_member_activity_events enable row level security;
revoke all on public.fp_member_activity_events from public, anon, authenticated;
grant insert on public.fp_member_activity_events to anon, authenticated;
grant insert on public.fp_member_activity_events to service_role;

drop policy if exists fp_member_activity_events_client_insert on public.fp_member_activity_events;
create policy fp_member_activity_events_client_insert
  on public.fp_member_activity_events
  for insert
  to anon, authenticated
  with check (
    member_name in ('Niloy', 'Boro Mama', 'Muku', 'Mishu', 'Mitul', 'Ishrat', 'Ammu', 'Maiza')
    and event_type in ('login', 'heartbeat', 'logout')
  );

create or replace function public.get_family_member_activity()
returns table (
  session_id uuid,
  member_name text,
  started_at timestamptz,
  last_seen_at timestamptz,
  ended_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  select
    activity.session_id,
    (array_agg(activity.member_name order by activity.occurred_at))[1],
    min(activity.occurred_at) filter (where activity.event_type = 'login'),
    max(activity.occurred_at) filter (where activity.event_type in ('login', 'heartbeat')),
    max(activity.occurred_at) filter (where activity.event_type = 'logout')
  from public.fp_member_activity_events as activity
  where activity.occurred_at >= now() - interval '3 days'
    and (select auth.role()) = 'service_role'
  group by activity.session_id
  having min(activity.occurred_at) filter (where activity.event_type = 'login') is not null
  order by min(activity.occurred_at) filter (where activity.event_type = 'login') desc
$$;

revoke all on function public.get_family_member_activity() from public, anon, authenticated;
grant execute on function public.get_family_member_activity() to service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_catalog.pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'fp_member_activity_events'
     ) then
    alter publication supabase_realtime add table public.fp_member_activity_events;
  end if;
end;
$$;
