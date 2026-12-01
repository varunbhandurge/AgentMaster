-- Agent Master OS: True 24/7 Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

create table if not exists public.swarm_state (
  id text primary key default 'default_user',
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_lifecycle (
  agent_id text primary key,
  agent_name text not null,
  domain text not null,
  status text not null default 'ACTIVE',
  queue_depth int not null default 0,
  idle_seconds int not null default 0,
  idle_threshold_seconds int not null default 180,
  sleep_reason text,
  last_heartbeat_at timestamptz not null default now()
);

create table if not exists public.health_telemetry_logs (
  id uuid primary key default gen_random_uuid(),
  recorded_at timestamptz not null default now(),
  recovery_score int,
  resting_hr_bpm int,
  hrv_ms int,
  sleep_hours numeric(4,2),
  active_calories int,
  water_ml int default 0,
  protein_g int default 0,
  calories_current int default 0
);

create table if not exists public.health_reports (
  id uuid primary key default gen_random_uuid(),
  period text not null check (period in ('eod', 'monthly', 'quarterly')),
  summary_markdown text not null,
  metrics_json jsonb not null,
  delivered_via text,
  created_at timestamptz not null default now()
);
