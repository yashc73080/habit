# Habit House

Habit House is a private, mobile-first group habit tracker built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase Auth/Postgres.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Supabase Auth with magic link login
- Supabase Postgres over the transaction pooler
- Vercel deployment target

## Project structure

```text
.
|-- app
|   |-- auth/callback/route.ts
|   |-- dashboard/page.tsx
|   |-- login/page.tsx
|   |-- manifest.webmanifest/route.ts
|   |-- globals.css
|   |-- layout.tsx
|   `-- page.tsx
|-- components
|   |-- add-habit-form.tsx
|   |-- group-access-card.tsx
|   |-- group-view.tsx
|   |-- habit-item.tsx
|   |-- habit-list.tsx
|   |-- login-form.tsx
|   |-- sign-out-button.tsx
|   `-- user-section.tsx
|-- lib
|   |-- actions.ts
|   |-- auth.ts
|   |-- queries.ts
|   |-- types.ts
|   |-- utils.ts
|   `-- supabase
|       |-- client.ts
|       |-- env.ts
|       |-- middleware.ts
|       `-- server.ts
|-- supabase
|   `-- schema.sql
|-- .env.example
|-- .eslintrc.json
|-- middleware.ts
|-- next.config.mjs
|-- package.json
|-- postcss.config.js
|-- tailwind.config.ts
`-- tsconfig.json
```

## Supabase setup

1. Create a new Supabase project.
2. In Supabase, open the SQL Editor and run [supabase/schema.sql](/c:/Users/hsayc/dev/habit/supabase/schema.sql).
3. In `Authentication > Providers`, enable Email and turn on magic links.
4. In `Authentication > URL Configuration`, add:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/auth/callback`
5. In `Project Settings > API`, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. In `Project Settings > Database`, copy the transaction pooler connection string and save it as `DIRECT_URL`.

## Local development

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DIRECT_URL=postgresql://postgres.your-ref:password@aws-0-region.pooler.supabase.com:6543/postgres
```

3. Start the app:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Data model

Core tables:

- `users`: app profile for each authenticated user
- `groups`: private shared habit groups
- `group_members`: membership join table
- `habits`: persistent habits owned by a user inside a group
- `habit_logs`: one row per habit per day, stored by `date`

Important behavior:

- Habits are created once and reused daily.
- Daily state lives in `habit_logs`.
- If there is no `habit_logs` row for today, the habit is treated as incomplete.
- The app upserts by `(habit_id, date)` when a user taps a checkbox.

## Main query

The dashboard runs a server-side SQL query through [lib/db.ts](/c:/Users/hsayc/dev/habit/lib/db.ts) to fetch:

- all users in the group
- each user’s habits
- today’s habit log if it exists

It is effectively a left join across `group_members`, `users`, `habits`, and `habit_logs` for the requested date.

Current implementation note:

- Supabase Auth still handles login/session cookies.
- App data reads and writes use `DIRECT_URL` through a server-only Postgres client in [lib/db.ts](/c:/Users/hsayc/dev/habit/lib/db.ts).
- This is a good fit for Vercel because the transaction pooler is designed for short-lived serverless connections.

## Deployment to Vercel

1. Push this project to GitHub.
2. Import the repo into Vercel.
3. Add the same environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `DIRECT_URL`
4. In Supabase `Authentication > URL Configuration`, add your production URLs:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URL: `https://your-app.vercel.app/auth/callback`
5. Deploy.

## Notes

- This app assumes one active group per user in the dashboard and loads the first membership it finds.
- Users can only toggle their own habits, but everyone in the group can view all habits and completion status.
- Streaks are calculated with simple consecutive-day logic from recent completed logs.
- Because app data uses direct SQL, database access is enforced in server code rather than via Supabase RLS at runtime.
