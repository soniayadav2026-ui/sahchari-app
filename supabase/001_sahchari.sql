-- Sahchari tables for the shared "provoice" Supabase project.
-- Names start with sahchari_ so they never mix with provoice's own tables.
-- Only non-sensitive data lives here. Health answers, visits, recordings and documents stay on the phone.
-- Paste this whole file into: Supabase dashboard → provoice → SQL Editor → New query → Run.

create table if not exists public.sahchari_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  age_band text not null check (age_band in ('18-24','25-34','35-44','45-54','55-64','65+')),
  lang text not null default 'en' check (lang in ('en','hi')),
  voice boolean not null default true,
  plan text not null default 'trial' check (plan in ('trial','monthly','yearly')),  -- prototype only, no payments
  plan_started_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sahchari_journey (
  user_id uuid primary key references auth.users (id) on delete cascade,
  milestones jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: each signed-in user can see and change only her own row.
alter table public.sahchari_profiles enable row level security;
alter table public.sahchari_journey enable row level security;

drop policy if exists "own profile: read" on public.sahchari_profiles;
drop policy if exists "own profile: insert" on public.sahchari_profiles;
drop policy if exists "own profile: update" on public.sahchari_profiles;
drop policy if exists "own profile: delete" on public.sahchari_profiles;
create policy "own profile: read"   on public.sahchari_profiles for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: insert" on public.sahchari_profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "own profile: update" on public.sahchari_profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "own profile: delete" on public.sahchari_profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "own journey: read" on public.sahchari_journey;
drop policy if exists "own journey: insert" on public.sahchari_journey;
drop policy if exists "own journey: update" on public.sahchari_journey;
drop policy if exists "own journey: delete" on public.sahchari_journey;
create policy "own journey: read"   on public.sahchari_journey for select to authenticated using ((select auth.uid()) = user_id);
create policy "own journey: insert" on public.sahchari_journey for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own journey: update" on public.sahchari_journey for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own journey: delete" on public.sahchari_journey for delete to authenticated using ((select auth.uid()) = user_id);

-- Signed-out visitors get no access at all.
revoke all on public.sahchari_profiles from anon;
revoke all on public.sahchari_journey from anon;
grant select, insert, update, delete on public.sahchari_profiles to authenticated;
grant select, insert, update, delete on public.sahchari_journey to authenticated;
