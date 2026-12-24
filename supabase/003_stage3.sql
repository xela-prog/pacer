-- Stage 3 update. Run once in the Supabase SQL editor. Keeps your data. Safe to run again.
-- The planner spaces sessions from the day a test was added.
alter table assessments add column if not exists created_at timestamptz not null default now();
