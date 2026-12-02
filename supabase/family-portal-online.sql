-- Family Portal shared online data (additive migration)
-- Paste this complete script into Supabase SQL Editor and run it once.
-- It creates fp_online_* objects only. It does not drop or alter existing tables.
-- IMPORTANT: this simple member-selector app uses the public anon role. These
-- policies allow anyone who can reach the deployed site/API to read and change
-- these rows. Do not use this pattern for confidential or high-value data.

begin;

do $preflight$
begin
  if to_regclass('public.fp_online_finance_records') is not null
     or to_regclass('public.fp_online_finance_deleted_ids') is not null
     or to_regclass('public.fp_online_rent_payments') is not null
     or to_regclass('public.fp_online_rent_payment_events') is not null
     or to_regclass('public.fp_online_feature_requests') is not null
     or to_regclass('public.fp_online_notices') is not null
     or to_regprocedure('public.fp_save_shared_finance_changes(jsonb,text[])') is not null
     or to_regprocedure('public.fp_import_legacy_finance_records(jsonb)') is not null
     or to_regprocedure('public.fp_use_entire_shared_backup_fund(text)') is not null
     or to_regprocedure('public.fp_online_log_rent_payment_change()') is not null then
    raise exception 'Family Portal online objects already exist. Inspect them before running this setup script.';
  end if;
end;
$preflight$;

grant usage on schema public to anon, authenticated;

create table public.fp_online_finance_records (
  id text primary key,
  category text not null check (category in ('House Rent', 'Landlord Payment', 'Bazar', 'Backup Fund', 'Admin')),
  kind text not null check (kind in ('rent-contribution', 'landlord-payment', 'bazar-contribution', 'backup-deposit', 'backup-use', 'admin-audit')),
  name text not null check (length(trim(name)) > 0),
  amount numeric(14, 2) not null check (amount >= 0),
  note text not null default '',
  date text not null,
  time text not null,
  created_at bigint not null,
  month_key text not null check (month_key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  action text,
  voided boolean not null default false,
  constraint fp_online_finance_amount_positive check (kind = 'admin-audit' or amount > 0),
  constraint fp_online_rent_contributor_names check (kind <> 'rent-contribution' or name in ('Boro Mama', 'Mishapu', 'Isu'))
);

create index fp_online_finance_month_kind_idx
  on public.fp_online_finance_records (month_key, kind)
  where voided = false;

create table public.fp_online_finance_deleted_ids (
  id text primary key,
  deleted_at timestamptz not null default now()
);
alter table public.fp_online_finance_deleted_ids enable row level security;
revoke all on table public.fp_online_finance_deleted_ids from public, anon, authenticated;
grant select, insert on table public.fp_online_finance_deleted_ids to anon, authenticated;
create policy fp_online_finance_deleted_ids_read on public.fp_online_finance_deleted_ids
  for select to anon, authenticated using (true);
create policy fp_online_finance_deleted_ids_insert on public.fp_online_finance_deleted_ids
  for insert to anon, authenticated with check (true);

create or replace function public.fp_import_legacy_finance_records(p_records jsonb)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $function$
begin
  if jsonb_typeof(p_records) <> 'array' then
    raise exception 'p_records must be a JSON array';
  end if;
  insert into public.fp_online_finance_records
    (id, category, kind, name, amount, note, date, time, created_at, month_key, action, voided)
  select r.id, r.category, r.kind, r.name, r.amount, coalesce(r.note, ''), r.date, r.time,
         r.created_at, r.month_key, r.action, coalesce(r.voided, false)
  from jsonb_to_recordset(p_records) as r(
    id text, category text, kind text, name text, amount numeric, note text,
    date text, time text, created_at bigint, month_key text, action text, voided boolean
  )
  where not exists (select 1 from public.fp_online_finance_deleted_ids d where d.id = r.id)
  on conflict (id) do nothing;
end;
$function$;
revoke all on function public.fp_import_legacy_finance_records(jsonb) from public;
grant execute on function public.fp_import_legacy_finance_records(jsonb) to anon, authenticated;

alter table public.fp_online_finance_records enable row level security;
revoke all on table public.fp_online_finance_records from public, anon, authenticated;
grant select, insert, update, delete on table public.fp_online_finance_records to anon, authenticated;
create policy fp_online_finance_read on public.fp_online_finance_records
  for select to anon, authenticated using (true);
create policy fp_online_finance_insert on public.fp_online_finance_records
  for insert to anon, authenticated with check (true);
create policy fp_online_finance_update on public.fp_online_finance_records
  for update to anon, authenticated using (true) with check (true);
create policy fp_online_finance_delete on public.fp_online_finance_records
  for delete to anon, authenticated using (true);

create or replace function public.fp_save_shared_finance_changes(
  p_upsert jsonb default '[]'::jsonb,
  p_delete_ids text[] default '{}'::text[]
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $function$
begin
  if jsonb_typeof(p_upsert) <> 'array' then
    raise exception 'p_upsert must be a JSON array';
  end if;

  insert into public.fp_online_finance_records
    (id, category, kind, name, amount, note, date, time, created_at, month_key, action, voided)
  select r.id, r.category, r.kind, r.name, r.amount, coalesce(r.note, ''), r.date, r.time,
         r.created_at, r.month_key, r.action, coalesce(r.voided, false)
  from jsonb_to_recordset(p_upsert) as r(
    id text, category text, kind text, name text, amount numeric, note text,
    date text, time text, created_at bigint, month_key text, action text, voided boolean
  )
  where not exists (select 1 from public.fp_online_finance_deleted_ids d where d.id = r.id)
  on conflict (id) do update set
    category = excluded.category,
    kind = excluded.kind,
    name = excluded.name,
    amount = excluded.amount,
    note = excluded.note,
    date = excluded.date,
    time = excluded.time,
    created_at = excluded.created_at,
    month_key = excluded.month_key,
    action = excluded.action,
    voided = excluded.voided;

  if coalesce(array_length(p_delete_ids, 1), 0) > 0 then
    insert into public.fp_online_finance_deleted_ids (id)
      select unnest(p_delete_ids)
      on conflict (id) do nothing;
    delete from public.fp_online_finance_records where id = any(p_delete_ids);
  end if;
end;
$function$;

revoke all on function public.fp_save_shared_finance_changes(jsonb, text[]) from public;
grant execute on function public.fp_save_shared_finance_changes(jsonb, text[]) to anon, authenticated;

-- The advisory transaction lock serializes Backup Used operations so two
-- simultaneous requests cannot both consume the same displayed balance.
create or replace function public.fp_use_entire_shared_backup_fund(p_name text)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $function$
declare
  current_balance numeric(14, 2);
  dhaka_time timestamp without time zone;
begin
  if coalesce(length(trim(p_name)), 0) = 0 then
    raise exception 'A contributor name is required';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('fp_online_backup_fund', 0));
  select coalesce(sum(case when kind = 'backup-deposit' then amount else -amount end), 0)
    into current_balance
    from public.fp_online_finance_records
    where category = 'Backup Fund'
      and kind in ('backup-deposit', 'backup-use')
      and voided = false;

  if current_balance <= 0 then
    raise exception 'There is no Backup Fund balance to use';
  end if;

  dhaka_time := clock_timestamp() at time zone 'Asia/Dhaka';
  insert into public.fp_online_finance_records
    (id, category, kind, name, amount, note, date, time, created_at, month_key, action, voided)
  values (
    gen_random_uuid()::text, 'Backup Fund', 'backup-use', trim(p_name), current_balance,
    'Backup Fund was used; a new savings cycle starts at zero.',
    to_char(dhaka_time, 'DD/MM/YYYY'), to_char(dhaka_time, 'HH24:MI:SS'),
    floor(extract(epoch from clock_timestamp()) * 1000)::bigint,
    to_char(dhaka_time, 'YYYY-MM'), 'Backup Used', false
  );
end;
$function$;

revoke all on function public.fp_use_entire_shared_backup_fund(text) from public;
grant execute on function public.fp_use_entire_shared_backup_fund(text) to anon, authenticated;

create table public.fp_online_rent_payments (
  id uuid primary key default gen_random_uuid(),
  payment_year integer not null check (payment_year between 2000 and 2200),
  payment_month integer not null check (payment_month between 1 and 12),
  status text not null check (status in ('paid', 'unpaid')),
  amount numeric(14, 2) not null default 0 check (amount >= 0),
  payment_date date,
  note text not null default '',
  updated_by text not null,
  updated_at timestamptz not null default now(),
  unique (payment_year, payment_month),
  constraint fp_online_paid_requires_details check (status <> 'paid' or (amount > 0 and payment_date is not null))
);

create table public.fp_online_rent_payment_events (
  id bigint generated always as identity primary key,
  payment_year integer not null,
  payment_month integer not null,
  old_record jsonb,
  new_record jsonb not null,
  changed_at timestamptz not null default now()
);

create index fp_online_rent_events_month_idx
  on public.fp_online_rent_payment_events (payment_year desc, payment_month desc, changed_at desc);

create or replace function public.fp_online_log_rent_payment_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  insert into public.fp_online_rent_payment_events
    (payment_year, payment_month, old_record, new_record)
  values (
    new.payment_year, new.payment_month,
    case when tg_op = 'UPDATE' then to_jsonb(old) else null end,
    to_jsonb(new)
  );
  return new;
end;
$function$;

revoke all on function public.fp_online_log_rent_payment_change() from public;

create trigger fp_online_rent_payment_history_trigger
  after insert or update on public.fp_online_rent_payments
  for each row execute function public.fp_online_log_rent_payment_change();

alter table public.fp_online_rent_payments enable row level security;
alter table public.fp_online_rent_payment_events enable row level security;
revoke all on table public.fp_online_rent_payments from public, anon, authenticated;
revoke all on table public.fp_online_rent_payment_events from public, anon, authenticated;
grant select, insert, update on table public.fp_online_rent_payments to anon, authenticated;
grant select on table public.fp_online_rent_payment_events to anon, authenticated;
create policy fp_online_rent_payments_read on public.fp_online_rent_payments
  for select to anon, authenticated using (true);
create policy fp_online_rent_payments_insert on public.fp_online_rent_payments
  for insert to anon, authenticated with check (true);
create policy fp_online_rent_payments_update on public.fp_online_rent_payments
  for update to anon, authenticated using (true) with check (true);
create policy fp_online_rent_events_read on public.fp_online_rent_payment_events
  for select to anon, authenticated using (true);

create table public.fp_online_feature_requests (
  id uuid primary key default gen_random_uuid(),
  member_name text not null check (length(trim(member_name)) > 0),
  request_text text not null check (length(trim(request_text)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index fp_online_feature_requests_created_idx
  on public.fp_online_feature_requests (created_at desc);

alter table public.fp_online_feature_requests enable row level security;
revoke all on table public.fp_online_feature_requests from public, anon, authenticated;
grant select, insert on table public.fp_online_feature_requests to anon, authenticated;
create policy fp_online_feature_requests_read on public.fp_online_feature_requests
  for select to anon, authenticated using (true);
create policy fp_online_feature_requests_insert on public.fp_online_feature_requests
  for insert to anon, authenticated with check (true);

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
grant select, insert on table public.fp_online_notices to anon, authenticated;
drop policy if exists fp_online_notices_read on public.fp_online_notices;
create policy fp_online_notices_read on public.fp_online_notices
  for select to anon, authenticated using (true);
drop policy if exists fp_online_notices_insert on public.fp_online_notices;
create policy fp_online_notices_insert on public.fp_online_notices
  for insert to anon, authenticated with check (true);

do $publication$
begin
  if not exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    execute 'create publication supabase_realtime';
  end if;
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_catalog.pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fp_online_finance_records') then
      execute 'alter publication supabase_realtime add table public.fp_online_finance_records';
    end if;
    if not exists (select 1 from pg_catalog.pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fp_online_rent_payments') then
      execute 'alter publication supabase_realtime add table public.fp_online_rent_payments';
    end if;
    if not exists (select 1 from pg_catalog.pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fp_online_rent_payment_events') then
      execute 'alter publication supabase_realtime add table public.fp_online_rent_payment_events';
    end if;
    if not exists (select 1 from pg_catalog.pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fp_online_feature_requests') then
      execute 'alter publication supabase_realtime add table public.fp_online_feature_requests';
    end if;
    if not exists (select 1 from pg_catalog.pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fp_online_notices') then
      execute 'alter publication supabase_realtime add table public.fp_online_notices';
    end if;
  end if;
end;
$publication$;

commit;
