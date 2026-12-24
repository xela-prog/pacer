-- Pacer: build the whole database from scratch.
-- WARNING: this erases all Pacer data already in these tables.
-- Use this one file instead of schema.sql, security.sql and delete_account.sql.

begin;

-- ===== Reset =====
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists handle_new_user();
drop function if exists delete_account();
drop function if exists limit_name_changes() cascade;
drop table if exists study_log, day_exceptions, events, assessments, topics, courses, profiles cascade;

-- ===== Tables, triggers and row-level security =====

create table profiles (
  id            uuid primary key references auth.users on delete cascade,
  username      text check (char_length(username) between 3 and 30),
  study_from    time not null default '16:00',
  study_to      time not null default '22:00',
  days_off      smallint[] not null default '{}'       -- weekly, 0 = Monday
                check (cardinality(days_off) <= 3 and days_off <@ '{0,1,2,3,4,5,6}'::smallint[]),
  review_day    boolean not null default true,
  reminders     boolean not null default true,
  remind_before int not null default 10 check (remind_before >= 0),  -- minutes
  check (study_from < study_to)
);
create unique index profiles_username_key on profiles (lower(username));

create table courses (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null default auth.uid() references profiles on delete cascade,
  name     text not null,
  subject  text,
  color    text not null,
  unique (id, user_id)      -- lets other tables require "same owner"
);

create table topics (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references profiles on delete cascade,
  course_id  uuid not null,
  name       text not null,
  level      text not null check (level in ('lost','shaky','okay','solid')),
  foreign key (course_id, user_id) references courses (id, user_id) on delete cascade
);

create table assessments (   -- exams, tests and quizzes
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references profiles on delete cascade,
  course_id  uuid not null,
  kind       text not null check (kind in ('exam','test','quiz')),
  due_date   date not null,
  start_time time,
  end_time   time,
  foreign key (course_id, user_id) references courses (id, user_id) on delete cascade
);

create table events (        -- weekly schedule: classes, work, etc.
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references profiles on delete cascade,
  course_id  uuid,           -- empty for work, gym...
  title      text not null,
  kind       text not null,
  weekday    smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time   time not null,
  check (start_time < end_time),
  foreign key (course_id, user_id) references courses (id, user_id) on delete cascade
);

create table day_exceptions (  -- one-off changes to days off
  user_id  uuid not null default auth.uid() references profiles on delete cascade,
  day      date not null,
  is_off   boolean not null,   -- true: off that date; false: studying despite weekly day off
  primary key (user_id, day)
);

create table study_log (     -- what happened to past sessions
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references profiles on delete cascade,
  course_id    uuid not null,
  topic_id     uuid references topics on delete set null,
  day          date not null,
  start_time   time not null,
  minutes      int not null check (minutes > 0),
  status       text not null check (status in ('done','missed','cancelled')),
  unique (user_id, day, start_time),
  foreign key (course_id, user_id) references courses (id, user_id) on delete cascade
);

create index on courses (user_id);
create index on topics (user_id, course_id);
create index on assessments (user_id, due_date);
create index on events (user_id);

-- Every new account gets a profile row automatically
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Each user can only see and change their own rows
alter table profiles enable row level security;
create policy own_profile on profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant select, update on profiles to authenticated;

do $$
declare t text;
begin
  foreach t in array array['courses','topics','assessments','events','day_exceptions','study_log'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I for all to authenticated
      using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
  end loop;
end $$;

-- ===== Security hardening =====

-- 1. A log entry can only point to your own topic
alter table topics add constraint topics_id_user_key unique (id, user_id);
alter table study_log drop constraint study_log_topic_id_fkey;
alter table study_log add constraint study_log_topic_owner_fkey
  foreign key (topic_id, user_id) references topics (id, user_id)
  on delete set null (topic_id);

-- 2. Limit text length so nobody can fill the database with huge values
alter table courses add constraint courses_text_len check (
  char_length(name) between 1 and 80 and char_length(subject) <= 80 and char_length(color) <= 30);
alter table topics add constraint topics_name_len check (char_length(name) between 1 and 120);
alter table events add constraint events_text_len check (
  char_length(title) between 1 and 120 and char_length(kind) <= 30);

-- 3. Reset permissions to exactly what the app needs; signed-out visitors get none
revoke all on profiles, courses, topics, assessments, events, day_exceptions, study_log
  from anon, authenticated;
grant select, update on profiles to authenticated;
grant select, insert, update, delete
  on courses, topics, assessments, events, day_exceptions, study_log to authenticated;


-- ===== Account deletion =====
create function delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();  -- cascades to all their rows
$$;
revoke execute on function delete_account() from public, anon;
grant execute on function delete_account() to authenticated;

-- Accounts that already exist get their profile row back
insert into profiles (id) select id from auth.users;

-- ===== Stage 2 columns =====
alter table assessments add column if not exists subject text check (char_length(subject) <= 80);
-- keeps courses and topics in the order you added them
alter table courses add column if not exists created_at timestamptz not null default clock_timestamp();
alter table topics  add column if not exists created_at timestamptz not null default clock_timestamp();

-- ===== Stage 3 columns =====
alter table assessments add column if not exists created_at timestamptz not null default now();

-- ===== Stage 4 columns =====
alter table profiles    add column if not exists intro_done boolean not null default false;  -- has seen the intro
alter table assessments add column if not exists answered   boolean not null default false;  -- "How did it go?"

-- ===== Name and username limits =====
alter table profiles add column if not exists full_name text check (char_length(full_name) between 1 and 80);
alter table profiles add column if not exists name_changed_at timestamptz;
alter table profiles add column if not exists username_changed_at timestamptz;

-- copy the names people typed at sign-up
update profiles p set full_name = nullif(left(trim(u.raw_user_meta_data->>'full_name'), 80), '')
  from auth.users u where u.id = p.id and p.full_name is null;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(left(trim(new.raw_user_meta_data->>'full_name'), 80), ''));
  return new;
end $$;

-- The database enforces the limits, so they cannot be skipped from the browser.
-- Choosing a first name or username does not count as a change.
create or replace function limit_name_changes() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.name_changed_at := old.name_changed_at;
  new.username_changed_at := old.username_changed_at;

  if old.full_name is not null and new.full_name is distinct from old.full_name then
    if new.full_name is null or old.name_changed_at > now() - interval '6 months' then
      raise exception 'NAME_LIMIT';
    end if;
    new.name_changed_at := now();
  end if;

  if old.username is not null and new.username is distinct from old.username then
    if new.username is null or old.username_changed_at > now() - interval '1 month' then
      raise exception 'USERNAME_LIMIT';
    end if;
    new.username_changed_at := now();
  end if;

  return new;
end $$;

drop trigger if exists limit_name_changes on profiles;
create trigger limit_name_changes before update on profiles
  for each row execute function limit_name_changes();

-- ===== Security limits (same as 006_security.sql) =====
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

commit;
