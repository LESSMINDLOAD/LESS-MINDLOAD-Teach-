-- LESS MINDLOAD · TEACH — single-user foundation
-- Run in Supabase SQL Editor after creating the project.
-- Every row belongs to the authenticated owner. No public read/write policies.

create table if not exists public.teacher_profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Lehrkraft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  subject text not null,
  grade text not null default '',
  school_year text not null default '',
  students integer not null default 0 check (students >= 0),
  room text not null default '',
  annual_plan text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 4),
  period smallint not null check (period between 1 and 12),
  starts_at time not null,
  ends_at time not null,
  unique (user_id, weekday, period)
);

create table if not exists public.days_off (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  title text not null,
  kind text not null default 'Ferien'
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  starts_on date,
  ends_on date,
  goals text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  title text not null,
  lesson_date date,
  period smallint,
  duration smallint not null default 1 check (duration in (1,2)),
  lesson_type text not null default 'Übungsstunde',
  status text not null default 'planned',
  goals text not null default '',
  flow text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  kind text not null default 'Arbeitsblatt',
  storage_path text,
  file_name text,
  file_size bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Neues Gespräch',
  summary text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);


-- Reusable documents generated from lesson materials (compiled book, KLN, GLN).
create table if not exists public.unit_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  phase_id uuid,
  kind text not null check (kind in ('compiled-book','kln','gln')),
  title text not null,
  content text not null default '',
  status text not null default 'draft' check (status in ('draft','finalized','conducted')),
  source_material_ids text[] not null default '{}',
  source_fingerprint text not null default '',
  stale boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.unit_documents enable row level security;
drop policy if exists owner_all on public.unit_documents;
create policy owner_all on public.unit_documents for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create index if not exists idx_unit_documents_owner_unit on public.unit_documents(user_id, unit_id);

-- Keep the phase relationship explicit while preserving existing material rows.
alter table public.materials add column if not exists phase_id uuid;
alter table public.materials add column if not exists content text not null default '';
alter table public.materials add column if not exists updated_at timestamptz not null default now();
\n-- Enable RLS and owner-only access for every personal table.
do $$
declare t text;
begin
  foreach t in array array['teacher_profile','courses','timetable_slots','days_off','units','lessons','materials','unit_documents','ai_conversations','ai_messages']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists owner_all on public.%I', t);
    execute format('create policy owner_all on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

create index if not exists idx_courses_owner on public.courses(user_id);
create index if not exists idx_units_owner_course on public.units(user_id, course_id);
create index if not exists idx_lessons_owner_date on public.lessons(user_id, lesson_date);
create index if not exists idx_materials_owner on public.materials(user_id);
create index if not exists idx_ai_messages_conversation on public.ai_messages(user_id, conversation_id, created_at);

-- Private bucket; access policies are added after the project owner confirms storage needs.
insert into storage.buckets (id, name, public, file_size_limit)
values ('teaching-materials', 'teaching-materials', false, 20971520)
on conflict (id) do nothing;
