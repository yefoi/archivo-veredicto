-- ============================================================================
-- Archivo Veredicto — Esquema SQL para Supabase (PostgreSQL)
-- Pega y ejecuta este script en Supabase Dashboard -> SQL Editor -> New query
-- ============================================================================

-- 1. Votos comunitarios compartidos (1 voto por visitante/hash y expediente)
create table if not exists public.dossier_votes (
  id bigint generated always as identity primary key,
  dossier_id text not null,
  voter_hash text not null,
  stance text not null check (stance in ('yes', 'no')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (dossier_id, voter_hash)
);

create index if not exists idx_dossier_votes_dossier_id on public.dossier_votes (dossier_id);

-- 2. Notas comunitarias con fuente obligatoria y triaje de Jev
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
  created_at timestamptz not null default now()
);

create index if not exists idx_community_notes_dossier on public.community_notes (dossier_id, status);

-- 3. Registro auditable de verificaciones ejecutadas en /api/verify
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

-- Seguridad: activar RLS (las Vercel Functions usan SUPABASE_SERVICE_ROLE_KEY en servidor)
alter table public.dossier_votes enable row level security;
alter table public.community_notes enable row level security;
alter table public.verification_logs enable row level security;

-- Lectura pública opcional para notas aprobadas
drop policy if exists "Lectura publica de notas aprobadas" on public.community_notes;
create policy "Lectura publica de notas aprobadas"
  on public.community_notes for select
  using (status = 'approved');
