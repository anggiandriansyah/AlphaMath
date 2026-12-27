-- AlphaMath Database Schema for Supabase (PostgreSQL) — 200 Levels Edition
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- Perluas batas level ke 200 bila tabel sudah dibuat sebelumnya
do $$
begin
  if exists (select 1 from information_schema.table_constraints where constraint_name = 'level_progress_level_id_check') then
    alter table public.level_progress drop constraint level_progress_level_id_check;
  end if;
  if exists (select 1 from information_schema.table_constraints where constraint_name = 'score_history_level_id_check') then
    alter table public.score_history drop constraint score_history_level_id_check;
  end if;
end $$;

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

create table if not exists public.level_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  level_id integer not null check (level_id between 1 and 200),
  unlocked boolean not null default false,
  practice_score integer not null default 0 check (practice_score between 0 and 100),
  practice_attempts integer not null default 0 check (practice_attempts >= 0),
  exam_score integer check (exam_score between 0 and 100),
  exam_completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, level_id)
);

alter table public.level_progress
  add constraint level_progress_level_id_check check (level_id between 1 and 200);

create table if not exists public.score_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_type text not null check (entry_type in ('Latihan', 'Ujian', 'Kuis Harian')),
  level_id integer not null default 0 check (level_id between 0 and 200),
  score integer not null check (score between 0 and 100),
  exp_earned integer not null default 0 check (exp_earned >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  passed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.score_history
  add constraint score_history_level_id_check check (level_id between 0 and 200);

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

-- Opsional: Tambah kolom jenjang di leaderboard agar filter online per jenjang tersimpan di server
alter table public.leaderboard_entries
  add column if not exists tier text not null default 'SD';

-- Opsional: Reset otomatis harian & mingguan menggunakan pg_cron (aktifkan ekstensi pg_cron di Dashboard Supabase)
-- select cron.schedule('alphamath-daily-reset', '0 17 * * *', $$update public.leaderboard_entries set daily_points = 0;$$);
-- select cron.schedule('alphamath-weekly-reset', '0 17 * * 0', $$update public.leaderboard_entries set weekly_points = 0;$$);
