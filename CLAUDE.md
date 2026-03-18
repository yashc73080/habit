# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Habit House is an open-access, mobile-first group habit tracker. Anyone with a group URL can view the group, add themselves, and track habits. No authentication required. Person identity is stored in browser localStorage.

## Commands

```bash
npm run dev          # Start development server on localhost:3000
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
```

## Architecture

### Database Access

Uses **direct Postgres connection** via the `postgres` package (`lib/db.ts`). Connects directly to the Supabase transaction pooler (`DIRECT_URL` env var). Designed for Vercel serverless functions with `prepare: false` and connection pooling via a global singleton.

**No RLS policies** - all tables have Row Level Security disabled. This is an open-access app where anyone with a group URL can participate.

### Server Actions

All mutations use Next.js Server Actions in `lib/actions.ts`:
- `createGroupAction` - create new group, returns groupId
- `createPersonAction` - add person to group, returns personId
- `addHabitAction` - add habit for a person in group
- `toggleHabitAction` - toggle habit completion (anyone can toggle any habit)

Each action calls `revalidatePath("/group/[groupId]")` after mutation to refresh the UI.

### Data Model

- `persons` - individuals in groups (no auth dependency)
- `groups` - shared habit groups
- `group_members` - membership join table
- `habits` - persistent habits owned by a person in a group
- `habit_logs` - daily completion records, upserted by `(habit_id, date)`

Habits are created once and reused daily. If no `habit_logs` row exists for today, the habit is incomplete.

### Route Structure

- `/` - landing page (create new group or join existing)
- `/group/[groupId]` - group dashboard showing all persons and habits

### Person Identity

Person identity is stored in browser localStorage (`personId`). When visiting a group page:
1. Check localStorage for `personId`
2. If personId exists and is a member of the group, show full group view
3. If not a member, show "Add yourself to group" form
4. After adding, store new personId in localStorage

Users can switch between persons using the "Viewing as" dropdown.

## Environment Variables

Required in `.env.local`:
```
DIRECT_URL=postgresql://postgres.your-ref:password@aws-0-region.pooler.supabase.com:6543/postgres
```

## Key Patterns

### Date Handling

All dates use ISO format `YYYY-MM-DD`. Use `lib/utils.ts`:
- `getTodayDate()` - returns today's date string
- `shiftDate(date, days)` - shift date by offset
- `getDisplayDate(date)` - human-readable format

### Type Safety

TypeScript strict mode enabled. View models defined in `lib/types.ts`:
- `HabitView` - habit with completion state
- `PersonSectionView` - person with habits and stats
- `GroupViewModel` - full dashboard state

### Component Architecture

Server Components by default. Client Components only when needed for interactivity (forms, localStorage access). All database queries happen in Server Components; client components receive pre-fetched data as props.

### Open Access Model

This app has no authentication or authorization. Anyone with a group URL can:
- View all persons and their habits
- Add themselves as a new person
- Add habits for any person
- Toggle habit completion for any person

Person identity is maintained via localStorage for convenience, but is not enforced server-side.
