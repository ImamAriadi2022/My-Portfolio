-- ==============================================================================
-- SUPABASE EXTENSION & DELTA MIGRATION: EXTEND5.SQL
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query
-- (Menambahkan atribut lengkap kartu portofolio: role_label, highlight, project_status, project_date)
-- ==============================================================================

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS project_date DATE,
  ADD COLUMN IF NOT EXISTS role_label VARCHAR(120),
  ADD COLUMN IF NOT EXISTS highlight VARCHAR(255),
  ADD COLUMN IF NOT EXISTS project_status VARCHAR(50) DEFAULT 'Production';

-- Backfill tanggal proyek lama jika masih kosong
UPDATE public.projects
SET project_date = (created_at AT TIME ZONE 'utc')::date
WHERE project_date IS NULL;

-- Backfill status proyek berdasarkan keberadaan demo_url
UPDATE public.projects
SET project_status = CASE
  WHEN demo_url IS NOT NULL AND btrim(demo_url) <> '' AND btrim(demo_url) <> '#' THEN 'Production'
  ELSE 'Internal / Case Study'
END
WHERE project_status IS NULL OR btrim(project_status) = '';

CREATE INDEX IF NOT EXISTS idx_projects_project_date
  ON public.projects (project_date DESC NULLS LAST, created_at DESC);
