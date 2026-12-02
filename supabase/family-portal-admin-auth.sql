-- Family Portal Admin identity allowlist (additive migration)
-- Creates one new table and one read-only authorization helper.
-- Does not alter or delete existing tables or records.
-- After Niloy's verified Supabase Auth account exists, assign its Auth UUID
-- with the separate INSERT statement provided in the setup instructions.

begin;

do $preflight$
begin
  if to_regclass('public.fp_admin_users') is not null
     or to_regprocedure('public.is_family_portal_admin()') is not null then
    raise exception 'Family Portal Admin auth objects already exist. Inspect them before applying this migration.';
  end if;
end;
$preflight$;

create table public.fp_admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.fp_admin_users enable row level security;
revoke all on table public.fp_admin_users from public, anon, authenticated;
grant select on table public.fp_admin_users to authenticated;

create policy fp_admin_users_read_own_assignment
  on public.fp_admin_users
  for select to authenticated
  using (user_id = (select auth.uid()));

create function public.is_family_portal_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select exists (
    select 1
    from public.fp_admin_users a
    where a.user_id = (select auth.uid())
  );
$function$;

revoke all on function public.is_family_portal_admin() from public, anon;
grant execute on function public.is_family_portal_admin() to authenticated;

commit;
