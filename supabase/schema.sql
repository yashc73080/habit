-- Enable UUID generation
create extension if not exists pgcrypto;

-- Persons table (no auth dependency)
create table if not exists public.persons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- Groups table
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- Group members join table
create table if not exists public.group_members (
  person_id uuid not null references public.persons (id) on delete cascade,
  group_id uuid not null references public.groups (id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (person_id, group_id)
);

-- Habits table
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.persons (id) on delete cascade,
  group_id uuid not null references public.groups (id) on delete cascade,
  name text not null,
  created_at timestamptz default now(),
  unique (person_id, group_id, name)
);

-- Habit logs table
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  date date not null,
  completed boolean not null default false,
  created_at timestamptz default now(),
  unique (habit_id, date)
);

-- Indexes for performance
create index if not exists idx_group_members_group_id on public.group_members (group_id);
create index if not exists idx_group_members_person_id on public.group_members (person_id);
create index if not exists idx_habits_group_id on public.habits (group_id);
create index if not exists idx_habits_person_id on public.habits (person_id);
create index if not exists idx_habit_logs_habit_id on public.habit_logs (habit_id);
create index if not exists idx_habit_logs_date on public.habit_logs (date);
create index if not exists idx_habit_logs_habit_date on public.habit_logs (habit_id, date);

-- Disable RLS (open access model)
alter table public.persons disable row level security;
alter table public.groups disable row level security;
alter table public.group_members disable row level security;
alter table public.habits disable row level security;
alter table public.habit_logs disable row level security;

-- Helper function to get group data for a specific date
create or replace function public.get_group_habits_for_date(p_group_id uuid, p_date date default current_date)
returns table (
  group_id uuid,
  group_name text,
  member_person_id uuid,
  member_name text,
  habit_id uuid,
  habit_name text,
  log_id uuid,
  log_date date,
  completed boolean
)
language sql
security invoker
set search_path = public
as $$
  select
    g.id as group_id,
    g.name as group_name,
    p.id as member_person_id,
    p.name as member_name,
    h.id as habit_id,
    h.name as habit_name,
    hl.id as log_id,
    hl.date as log_date,
    hl.completed
  from public.group_members gm
  join public.groups g on g.id = gm.group_id
  join public.persons p on p.id = gm.person_id
  left join public.habits h
    on h.group_id = gm.group_id
   and h.person_id = gm.person_id
  left join public.habit_logs hl
    on hl.habit_id = h.id
   and hl.date = p_date
  where gm.group_id = p_group_id
  order by p.name asc, h.name asc nulls last;
$$;
