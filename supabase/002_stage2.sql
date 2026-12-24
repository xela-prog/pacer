-- Stage 2 update. Run once in the Supabase SQL editor. Keeps your data.
-- Safe to run again.
alter table assessments add column if not exists subject text check (char_length(subject) <= 80);
-- keeps courses and topics in the order you added them
alter table courses add column if not exists created_at timestamptz not null default clock_timestamp();
alter table topics  add column if not exists created_at timestamptz not null default clock_timestamp();
