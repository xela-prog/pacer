-- Pacer: security limits. Safe to run more than once; erases nothing.

-- 1. A cap on rows per account, so one account (or a bot) cannot fill the database
create or replace function limit_rows() returns trigger
language plpgsql set search_path = '' as $$
declare too_many boolean;
begin
  execute format(
    'select exists (select 1 from public.%I where user_id in (select user_id from added)
       group by user_id having count(*) > %s)', tg_table_name, tg_argv[0]::int)
  into too_many;
  if too_many then raise exception 'ROW_LIMIT'; end if;
  return null;
end $$;

do $$
declare t record;
begin
  for t in select * from (values ('courses', 50), ('topics', 1000), ('assessments', 500),
      ('events', 300), ('day_exceptions', 1000), ('study_log', 10000)) as l(name, most) loop
    execute format('drop trigger if exists limit_rows on public.%I', t.name);
    -- the check reads the new rows through "added"
    execute format('create trigger limit_rows after insert on public.%I
      referencing new table as added for each statement execute function public.limit_rows(%s)', t.name, t.most);
  end loop;
end $$;

-- 2. The username rule, enforced by the database and not only by the app.
--    "not valid" leaves old rows alone and checks every new or changed one.
alter table public.profiles drop constraint if exists profiles_username_chars;
alter table public.profiles add constraint profiles_username_chars
  check (username ~ '^[A-Za-z0-9._]{3,30}$') not valid;
