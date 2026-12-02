-- Restore the pre-email Family Portal sync model.
-- No finance, rent, bazar, notice, or feature-request rows are deleted or changed.
-- WARNING: shared online data becomes readable/writable through the public anon key.

begin;

do $preflight$
begin
  if to_regclass('public.fp_online_finance_records') is null
     or to_regclass('public.fp_online_finance_deleted_ids') is null
     or to_regclass('public.fp_online_rent_payments') is null
     or to_regclass('public.fp_online_rent_payment_events') is null
     or to_regclass('public.fp_online_feature_requests') is null
     or to_regclass('public.fp_online_notices') is null
     or to_regprocedure('public.fp_import_legacy_finance_records(jsonb)') is null
     or to_regprocedure('public.fp_save_shared_finance_changes(jsonb,text[])') is null
     or to_regprocedure('public.fp_use_entire_shared_backup_fund(text)') is null then
    raise exception 'Expected online sync objects are missing. No changes were applied.';
  end if;
end;
$preflight$;

-- Finance records: restore the old anonymous shared access policies.
alter table public.fp_online_finance_records enable row level security;
revoke all on table public.fp_online_finance_records from public, anon, authenticated;
grant select, insert, update, delete on table public.fp_online_finance_records to anon, authenticated;
drop policy if exists fp_online_finance_read on public.fp_online_finance_records;
drop policy if exists fp_online_finance_insert on public.fp_online_finance_records;
drop policy if exists fp_online_finance_update on public.fp_online_finance_records;
drop policy if exists fp_online_finance_delete on public.fp_online_finance_records;
drop policy if exists fp_online_finance_member_read on public.fp_online_finance_records;
drop policy if exists fp_online_finance_member_insert on public.fp_online_finance_records;
drop policy if exists fp_online_finance_member_update on public.fp_online_finance_records;
drop policy if exists fp_online_finance_member_delete on public.fp_online_finance_records;
create policy fp_online_finance_read on public.fp_online_finance_records
  for select to anon, authenticated using (true);
create policy fp_online_finance_insert on public.fp_online_finance_records
  for insert to anon, authenticated with check (true);
create policy fp_online_finance_update on public.fp_online_finance_records
  for update to anon, authenticated using (true) with check (true);
create policy fp_online_finance_delete on public.fp_online_finance_records
  for delete to anon, authenticated using (true);

-- Deletion markers used by the finance sync.
alter table public.fp_online_finance_deleted_ids enable row level security;
revoke all on table public.fp_online_finance_deleted_ids from public, anon, authenticated;
grant select, insert on table public.fp_online_finance_deleted_ids to anon, authenticated;
drop policy if exists fp_online_finance_deleted_ids_read on public.fp_online_finance_deleted_ids;
drop policy if exists fp_online_finance_deleted_ids_insert on public.fp_online_finance_deleted_ids;
drop policy if exists fp_online_finance_deleted_ids_member_read on public.fp_online_finance_deleted_ids;
drop policy if exists fp_online_finance_deleted_ids_member_insert on public.fp_online_finance_deleted_ids;
create policy fp_online_finance_deleted_ids_read on public.fp_online_finance_deleted_ids
  for select to anon, authenticated using (true);
create policy fp_online_finance_deleted_ids_insert on public.fp_online_finance_deleted_ids
  for insert to anon, authenticated with check (true);

-- Payment Calendar.
alter table public.fp_online_rent_payments enable row level security;
revoke all on table public.fp_online_rent_payments from public, anon, authenticated;
grant select, insert, update on table public.fp_online_rent_payments to anon, authenticated;
drop policy if exists fp_online_rent_payments_read on public.fp_online_rent_payments;
drop policy if exists fp_online_rent_payments_insert on public.fp_online_rent_payments;
drop policy if exists fp_online_rent_payments_update on public.fp_online_rent_payments;
drop policy if exists fp_online_rent_payments_member_read on public.fp_online_rent_payments;
drop policy if exists fp_online_rent_payments_member_insert on public.fp_online_rent_payments;
drop policy if exists fp_online_rent_payments_member_update on public.fp_online_rent_payments;
create policy fp_online_rent_payments_read on public.fp_online_rent_payments
  for select to anon, authenticated using (true);
create policy fp_online_rent_payments_insert on public.fp_online_rent_payments
  for insert to anon, authenticated with check (true);
create policy fp_online_rent_payments_update on public.fp_online_rent_payments
  for update to anon, authenticated using (true) with check (true);

alter table public.fp_online_rent_payment_events enable row level security;
revoke all on table public.fp_online_rent_payment_events from public, anon, authenticated;
grant select on table public.fp_online_rent_payment_events to anon, authenticated;
drop policy if exists fp_online_rent_events_read on public.fp_online_rent_payment_events;
drop policy if exists fp_online_rent_events_member_read on public.fp_online_rent_payment_events;
create policy fp_online_rent_events_read on public.fp_online_rent_payment_events
  for select to anon, authenticated using (true);

-- In-portal feature requests.
alter table public.fp_online_feature_requests enable row level security;
revoke all on table public.fp_online_feature_requests from public, anon, authenticated;
grant select, insert on table public.fp_online_feature_requests to anon, authenticated;
drop policy if exists fp_online_feature_requests_read on public.fp_online_feature_requests;
drop policy if exists fp_online_feature_requests_insert on public.fp_online_feature_requests;
drop policy if exists fp_online_feature_requests_member_read on public.fp_online_feature_requests;
drop policy if exists fp_online_feature_requests_member_insert on public.fp_online_feature_requests;
create policy fp_online_feature_requests_read on public.fp_online_feature_requests
  for select to anon, authenticated using (true);
create policy fp_online_feature_requests_insert on public.fp_online_feature_requests
  for insert to anon, authenticated with check (true);

-- Family notices; keep Realtime enabled.
alter table public.fp_online_notices enable row level security;
revoke all on table public.fp_online_notices from public, anon, authenticated;
grant select, insert on table public.fp_online_notices to anon, authenticated;
drop policy if exists fp_online_notices_read on public.fp_online_notices;
drop policy if exists fp_online_notices_insert on public.fp_online_notices;
drop policy if exists fp_online_notices_member_read on public.fp_online_notices;
drop policy if exists fp_online_notices_member_insert on public.fp_online_notices;
create policy fp_online_notices_read on public.fp_online_notices
  for select to anon, authenticated using (true);
create policy fp_online_notices_insert on public.fp_online_notices
  for insert to anon, authenticated with check (true);

do $publication$
begin
  if not exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    execute 'create publication supabase_realtime';
  end if;
  if not exists (
    select 1 from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'fp_online_notices'
  ) then
    execute 'alter publication supabase_realtime add table public.fp_online_notices';
  end if;
end;
$publication$;

-- The client syncs through these invoker functions using the public anon role.
revoke all on function public.fp_import_legacy_finance_records(jsonb) from public;
grant execute on function public.fp_import_legacy_finance_records(jsonb) to anon, authenticated;
revoke all on function public.fp_save_shared_finance_changes(jsonb,text[]) from public;
grant execute on function public.fp_save_shared_finance_changes(jsonb,text[]) to anon, authenticated;

-- Restore the pre-login behavior: the selected profile controls which Admin
-- buttons are shown in the UI, but the database does not verify that identity.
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

commit;
