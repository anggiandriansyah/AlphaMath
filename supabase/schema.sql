-- AlphaMath Database Schema for Supabase (PostgreSQL)
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Profil Pengguna (Sinkronisasi Level 1-50, EXP, Avatar, Streak)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Matematikawan Alpha',
  avatar_icon text not null default 'sigma',
  user_level integer not null default 1 check (user_level between 1 and 50),
  current_exp integer not null default 0 check (current_exp >= 0),
  total_exp integer not null default 0 check (total_exp >= 0),
  daily_target_exp integer not null default 200 check (daily_target_exp between 50 and 1000),
  today_exp integer not null default 0 check (today_exp >= 0),
  streak_days integer not null default 1 check (streak_days >= 1),
  last_active_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Progres 160 Level per Pengguna
create table if not exists public.level_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  level_id integer not null check (level_id between 1 and 160),
  unlocked boolean not null default false,
  practice_score integer not null default 0 check (practice_score between 0 and 100),
  practice_attempts integer not null default 0 check (practice_attempts >= 0),
  exam_score integer check (exam_score between 0 and 100),
  exam_completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, level_id)
);

-- 3. Riwayat Nilai (Latihan, Ujian, Kuis Harian)
create table if not exists public.score_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_type text not null check (entry_type in ('Latihan', 'Ujian', 'Kuis Harian')),
  level_id integer not null default 0 check (level_id between 0 and 160),
  score integer not null check (score between 0 and 100),
  exp_earned integer not null default 0 check (exp_earned >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  passed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Papan Peringkat (Read-only publik melalui security_invoker view)
create table if not exists public.leaderboard_entries (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_icon text not null default 'sigma',
  user_level integer not null default 1 check (user_level between 1 and 50),
  daily_points integer not null default 0 check (daily_points >= 0),
  weekly_points integer not null default 0 check (weekly_points >= 0),
  all_time_points integer not null default 0 check (all_time_points >= 0),
  updated_at timestamptz not null default now()
);

-- Index performa
create index if not exists idx_level_progress_user on public.level_progress (user_id);
create index if not exists idx_score_history_user_date on public.score_history (user_id, created_at desc);
create index if not exists idx_leaderboard_daily on public.leaderboard_entries (daily_points desc);
create index if not exists idx_leaderboard_weekly on public.leaderboard_entries (weekly_points desc);
create index if not exists idx_leaderboard_all_time on public.leaderboard_entries (all_time_points desc);

-- Aktifkan Row Level Security (RLS) pada semua tabel public
alter table public.profiles enable row level security;
alter table public.level_progress enable row level security;
alter table public.score_history enable row level security;
alter table public.leaderboard_entries enable row level security;

-- Policies: profiles (hanya pemilik akun)
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Policies: level_progress (hanya pemilik akun)
create policy "level_progress_select_own" on public.level_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "level_progress_insert_own" on public.level_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "level_progress_update_own" on public.level_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Policies: score_history (hanya pemilik akun, select & insert)
create policy "score_history_select_own" on public.score_history
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "score_history_insert_own" on public.score_history
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Policies: leaderboard_entries (semua user bisa baca, hanya pemilik bisa update miliknya)
create policy "leaderboard_select_all" on public.leaderboard_entries
  for select to anon, authenticated
  using (true);

create policy "leaderboard_insert_own" on public.leaderboard_entries
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "leaderboard_update_own" on public.leaderboard_entries
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
