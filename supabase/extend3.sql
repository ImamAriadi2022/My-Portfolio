-- ==============================================================================
-- SUPABASE EXTENSION & DELTA MIGRATION: EXTEND3.SQL
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query
-- (Menambahkan tabel client_profiles, orders, dan testimonials terverifikasi)
-- ==============================================================================

-- 1. TABEL CLIENT PROFILES (Pelanggan Tetap yang Login)
CREATE TABLE IF NOT EXISTS public.client_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  company VARCHAR(255),
  role VARCHAR(20) NOT NULL DEFAULT 'client',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABEL ORDERS (Pesanan Proyek dari Client Login maupun Guest)
CREATE TABLE IF NOT EXISTS public.orders (
  id BIGSERIAL PRIMARY KEY,
  order_code VARCHAR(32) UNIQUE NOT NULL,
  tracking_token VARCHAR(64) NOT NULL,
  client_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_name VARCHAR(255) NOT NULL,
  guest_email VARCHAR(255) NOT NULL,
  guest_phone VARCHAR(50),
  company VARCHAR(255),
  package_id VARCHAR(100),
  service_title VARCHAR(255) NOT NULL,
  agreed_price VARCHAR(100),
  deadline VARCHAR(100),
  brief TEXT NOT NULL,
  reference_url TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'pending_review', -- pending_review | confirmed | in_progress | review | completed | cancelled
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  admin_notes TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABEL TESTIMONIALS (Testimoni Terverifikasi per Order, Auto-Publish & Editable Admin)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT UNIQUE REFERENCES public.orders(id) ON DELETE SET NULL,
  client_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  client_name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  project_title VARCHAR(255) NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_orders_client_id ON public.orders (client_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_code ON public.orders (order_code);
CREATE INDEX IF NOT EXISTS idx_testimonials_is_published ON public.testimonials (is_published);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- client_profiles: User hanya dapat melihat & mengubah profil miliknya sendiri
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Clients can view own profile') THEN
    CREATE POLICY "Clients can view own profile" ON public.client_profiles
      FOR SELECT TO authenticated USING (auth.uid() = id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Clients can update own profile') THEN
    CREATE POLICY "Clients can update own profile" ON public.client_profiles
      FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
  END IF;

  -- orders: Client login hanya dapat melihat riwayat pesanan miliknya sendiri
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Clients can view own orders') THEN
    CREATE POLICY "Clients can view own orders" ON public.orders
      FOR SELECT TO authenticated USING (auth.uid() = client_id);
  END IF;

  -- testimonials: Pengunjung publik dapat membaca testimoni yang dipublikasikan
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view published testimonials') THEN
    CREATE POLICY "Public can view published testimonials" ON public.testimonials
      FOR SELECT USING (is_published = true);
  END IF;
END $$;
