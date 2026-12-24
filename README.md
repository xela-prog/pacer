# Pacer

A study planner that helps students avoid cramming. Built for Cosmo Hacks 2026.

## Run it
1. Open this folder in your editor.
2. Start Live Server on `index.html`.

## Database
Run `supabase/init.sql` in the Supabase SQL Editor. It erases existing Pacer data.

## Tests
`npm test` (needs Node 18 or newer, nothing to install)

## Layout
- `src/components` reusable pieces
- `src/screens` full pages
- `src/lib` logic and the database connection, no interface code

## Progress
- [x] Sign up, log in, log out
- [x] Courses, exams and schedule

Database updates: run `supabase/002_stage2.sql` once in the Supabase SQL editor
(not needed if you built the database from the latest `init.sql`). Then run
`supabase/003_stage3.sql` and `supabase/004_stage4.sql` and `supabase/005_names.sql` the same way.
- [x] Planner, dashboard and calendar
- [x] Settings, timer, intro and phone layout

## AI use
Parts of this project were designed and written with Claude (Anthropic).

## Password reset emails

1. Supabase > Authentication > URL Configuration > Redirect URLs: add `http://127.0.0.1:5500/**`, and your live address once deployed.
2. The built-in email service only sends to your own team, about 2 emails an hour. To email anyone, set up custom SMTP (for example Brevo) in Supabase. The SMTP key stays there, never in this code.

## Privacy and terms

The text is in `src/lib/legal.js` (French and English). `OWNER` and `CONTACT_EMAIL` at the top are shown publicly. Keep the text true when the app changes. It is not legal advice.

## Security

- Run `supabase/006_security.sql` once in the SQL editor (row limits and the username rule).
- `vercel.json` adds the security headers once deployed. If the Supabase project changes, change its address there too.
- The libraries and fonts are copies in `vendor/`. Nothing is loaded from other websites.
- In Supabase: minimum password length 8. Turn on "Confirm email" once custom SMTP works.
