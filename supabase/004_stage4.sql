-- Stage 4 update. Run once in the Supabase SQL editor. Keeps your data. Safe to run again.
alter table profiles    add column if not exists intro_done boolean not null default false;  -- has seen the intro
alter table assessments add column if not exists answered   boolean not null default false;  -- "How did it go?"
