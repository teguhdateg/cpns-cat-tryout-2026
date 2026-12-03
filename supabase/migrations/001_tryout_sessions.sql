-- Migration: Create tryout_sessions table for CPNS CAT Tryout 2026
-- Includes RLS policies configured for localhost usage without auth login.

create table if not exists public.tryout_sessions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  instansi text not null,
  jabatan text not null,
  formasi text not null,
  skd_twk int,
  skd_tiu int,
  skd_tkp int,
  skd_total int,
  skd_passed_pg boolean,
  skd_pass_probability numeric,
  skb_score int,
  final_weighted_score numeric,
  final_pass_probability numeric,
  study_recommendations jsonb,
  session_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_tryout_sessions_email_created_at
  on public.tryout_sessions (email, created_at desc);

alter table public.tryout_sessions enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.tryout_sessions to anon, authenticated;

-- Localhost-friendly RLS policies (no Supabase Auth login required)
create policy "Allow public read tryout_sessions"
  on public.tryout_sessions
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert tryout_sessions"
  on public.tryout_sessions
  for insert
  to anon, authenticated
  with check (true);

create policy "Allow public update tryout_sessions"
  on public.tryout_sessions
  for update
  to anon, authenticated
  using (true)
  with check (true);
