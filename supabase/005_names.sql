-- Name and username limits. Run once in the Supabase SQL editor. Keeps your data. Safe to run again.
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
