-- ==============================================================================
-- SUPABASE EXTENSION & DELTA MIGRATION: EXTEND4.SQL
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query
-- (Menambahkan kolom project_date pada tabel projects untuk pengurutan terbaru)
-- ==============================================================================

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS project_date DATE;

-- Backfill proyek yang sudah ada menggunakan tanggal created_at
UPDATE public.projects
SET project_date = (created_at AT TIME ZONE 'utc')::date
WHERE project_date IS NULL;

-- Index agar query urutan proyek terbaru lebih cepat
CREATE INDEX IF NOT EXISTS idx_projects_project_date
  ON public.projects (project_date DESC NULLS LAST, created_at DESC);
