-- ============================================================================
-- Archivo Veredicto — Esquema SQL completo e idempotente para Supabase (PostgreSQL)
-- Ejecuta este script en Supabase SQL Editor o Vercel Storage -> Query
-- ============================================================================

-- 1. Votos comunitarios compartidos (1 voto por visitante/hash y expediente)
create table if not exists public.dossier_votes (
  id bigint generated always as identity primary key,
  dossier_id text not null,
  voter_hash text not null,
  stance text not null check (stance in ('yes', 'no')),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (dossier_id, voter_hash)
);

alter table public.dossier_votes add column if not exists ip_hash text;

create index if not exists idx_dossier_votes_dossier_id on public.dossier_votes (dossier_id);
create index if not exists idx_dossier_votes_ip_dossier on public.dossier_votes (dossier_id, ip_hash);

-- 2. Notas comunitarias con fuente obligatoria, triaje de Jev y voto de utilidad
create table if not exists public.community_notes (
  id uuid primary key default gen_random_uuid(),
  dossier_id text not null,
  author text not null,
  stance text not null check (stance in ('contexto', 'evidencia', 'refutacion')),
  text text not null,
  source_url text not null,
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  jev_defamation_risk numeric(4,2) default 0,
  jev_spam_risk numeric(4,2) default 0,
  helpful_yes integer not null default 0,
  helpful_no integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.community_notes add column if not exists helpful_yes integer not null default 0;
alter table public.community_notes add column if not exists helpful_no integer not null default 0;

create index if not exists idx_community_notes_dossier on public.community_notes (dossier_id, status);

-- 2b. Votos de utilidad sobre notas comunitarias («¿Aporta contexto?»)
create table if not exists public.note_votes (
  id bigint generated always as identity primary key,
  note_id uuid not null references public.community_notes(id) on delete cascade,
  voter_hash text not null,
  helpful boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (note_id, voter_hash)
);

create index if not exists idx_note_votes_note_id on public.note_votes (note_id);

-- 3. Registro auditable y caché de verificaciones ejecutadas en /api/verify
create table if not exists public.verification_logs (
  id uuid primary key default gen_random_uuid(),
  dossier_id text,
  claim text not null,
  source_url text,
  engine text not null,
  evidence_score integer not null check (evidence_score between 0 and 100),
  suggested_status text not null,
  defamation_risk numeric(4,2) default 0,
  needs_human_review boolean not null default true,
  raw_summary jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_verification_logs_created on public.verification_logs (created_at desc);

-- 4. Propuestas comunitarias de nuevos expedientes (+ Proponer)
create table if not exists public.dossier_submissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  subtitle text not null,
  status text not null check (status in ('confirmada', 'parcial', 'abierto', 'en_curso', 'desmentida')),
  category text not null,
  origin_year integer not null,
  origin_source_id text not null default '4chan-x-pol',
  origin_place text not null default 'Internet / Comunidad',
  deadline date,
  summary text not null,
  source_url text not null,
  criteria jsonb not null default '{}'::jsonb,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  jev_defamation_risk numeric(4,2) default 0,
  jev_spam_risk numeric(4,2) default 0,
  submitter_ip_hash text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_dossier_submissions_mod on public.dossier_submissions (moderation_status, created_at desc);

-- 5. Suscriptores reales a «El Parte Semanal de Expedientes»
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'web_footer',
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  lang text not null default 'es',
  watched_dossier_id text,
  unsubscribe_token text,
  last_digest_sent_at timestamptz,
  ip_hash text,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers add column if not exists lang text not null default 'es';
alter table public.newsletter_subscribers add column if not exists watched_dossier_id text;
alter table public.newsletter_subscribers add column if not exists unsubscribe_token text;
alter table public.newsletter_subscribers add column if not exists last_digest_sent_at timestamptz;

-- 6. Reto diario determinista «¿Real o Humo?» (estadísticas globales por día)
create table if not exists public.quiz_attempts (
  id bigint generated always as identity primary key,
  challenge_date date not null,
  player_hash text not null,
  score integer not null check (score between 0 and 12),
  total integer not null check (total between 1 and 12),
  results_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (challenge_date, player_hash)
);

create index if not exists idx_quiz_attempts_date on public.quiz_attempts (challenge_date);

-- 7. Sobrescrituras editoriales desde /admin (actualizar veredicto/criterios sin redeploy)
create table if not exists public.dossier_overrides (
  dossier_id text primary key,
  status text check (status in ('confirmada', 'parcial', 'abierto', 'en_curso', 'desmentida')),
  criteria jsonb,
  editorial_note text,
  updated_at timestamptz not null default now()
);

-- 8. Alertas automáticas de fechas límite vencidas (Vercel Cron diario)
create table if not exists public.deadline_alerts (
  id uuid primary key default gen_random_uuid(),
  dossier_id text not null,
  deadline date not null,
  alert_type text not null check (alert_type in ('expired', 'upcoming_7d')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  summary text not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique (dossier_id, deadline, alert_type)
);

create index if not exists idx_deadline_alerts_status on public.deadline_alerts (status, deadline);

-- 9. Control ligero de rate limiting distribuido por IP hasheada
create table if not exists public.rate_limits (
  bucket_key text primary key,
  hits integer not null default 1,
  window_start timestamptz not null default now()
);

-- 10. Contador real de visitantes (online 5 min, últimas 24 h y total histórico)
create table if not exists public.site_visits (
  visitor_hash text primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  hits integer not null default 1,
  lang text
);

create index if not exists idx_site_visits_last_seen on public.site_visits (last_seen desc);

-- ============================================================================
-- Seguridad: activar RLS en todas las tablas
-- (Las Vercel Functions operan en servidor con SUPABASE_SECRET_KEY / SERVICE_ROLE)
-- ============================================================================
alter table public.dossier_votes enable row level security;
alter table public.community_notes enable row level security;
alter table public.note_votes enable row level security;
alter table public.verification_logs enable row level security;
alter table public.dossier_submissions enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.dossier_overrides enable row level security;
alter table public.deadline_alerts enable row level security;
alter table public.rate_limits enable row level security;
alter table public.site_visits enable row level security;

-- Lectura pública opcional para notas aprobadas y expedientes aprobados
drop policy if exists "Lectura publica de notas aprobadas" on public.community_notes;
create policy "Lectura publica de notas aprobadas"
  on public.community_notes for select
  using (status = 'approved');

drop policy if exists "Lectura publica de expedientes aprobados" on public.dossier_submissions;
create policy "Lectura publica de expedientes aprobados"
  on public.dossier_submissions for select
  using (moderation_status = 'approved');
