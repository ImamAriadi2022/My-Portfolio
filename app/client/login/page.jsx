'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase/client';
import '../../order/order.css';

function getSafeNextPath(rawNext) {
  if (typeof rawNext === 'string' && rawNext.startsWith('/') && !rawNext.startsWith('//')) {
    return rawNext;
  }
  return '/client';
}

function ClientLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Silakan masukkan email dan kata sandi.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      if (data?.session) {
        router.replace(nextPath);
      }
    } catch (err) {
      setErrorMsg(
        err.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah.'
          : err.message || 'Gagal masuk ke portal pelanggan.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="client-page-shell">
      <div className="client-container-narrow">
        <div className="client-topbar">
          <Link href="/" className="client-back-link">
            ← Beranda
          </Link>
          <Link href="/order" className="client-btn-outline">
            Pesan Tanpa Login (Guest)
          </Link>
        </div>

        <div className="client-card">
          <div className="client-header-block" style={{ textAlign: 'center' }}>
            <span className="client-badge" style={{ marginBottom: '12px' }}>
              Portal Pelanggan Tetap
            </span>
            <h1 className="client-title">Masuk Akun Klien</h1>
            <p className="client-subtitle">
              Lihat seluruh riwayat pesanan proyek, pantau progres, dan pesan ulang lebih cepat.
            </p>
          </div>

          {errorMsg && <div className="client-alert client-alert-error">{errorMsg}</div>}

          <form onSubmit={handleLogin}>
            <div className="client-form-group">
              <label className="client-label">Email *</label>
              <input
                type="email"
                className="client-input"
                placeholder="email@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="client-form-group">
              <label className="client-label">Kata Sandi *</label>
              <input
                type="password"
                className="client-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="client-btn-gold"
              style={{ width: '100%', marginTop: '6px' }}
              disabled={loading}
            >
              {loading ? 'Memproses...' : 'Masuk ke Portal Pelanggan'}
            </button>
          </form>

          <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '13px', color: '#94a3b8' }}>
            Belum punya akun pelanggan?{' '}
            <Link
              href={`/client/register${nextPath !== '/client' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
              style={{ color: '#dfb135', fontWeight: 600 }}
            >
              Daftar di sini
            </Link>
          </div>
          <div style={{ marginTop: '8px', textAlign: 'center', fontSize: '12.5px', color: '#64748b' }}>
            Hanya ingin melacak order Guest?{' '}
            <Link href="/order/track" style={{ color: '#cbd5e1' }}>
              Lacak dengan Kode Order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClientLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="client-page-shell">
          <div className="client-container-narrow">
            <div className="client-card">Memuat halaman login...</div>
          </div>
        </div>
      }
    >
      <ClientLoginContent />
    </Suspense>
  );
}
