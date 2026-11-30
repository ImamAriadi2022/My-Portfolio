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

function ClientRegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get('next'));

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password.length < 8) {
      setErrorMsg('Kata sandi minimal 8 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/client/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          password: formData.password,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mendaftarkan akun.');
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (signInError) {
        router.replace(`/client/login?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      router.replace(nextPath);
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat mendaftar.');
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
              Daftar Pelanggan Tetap
            </span>
            <h1 className="client-title">Buat Akun Klien</h1>
            <p className="client-subtitle">
              Nikmati pengisian form otomatis, riwayat seluruh proyek, dan kemudahan mengirim testimoni.
            </p>
          </div>

          {errorMsg && <div className="client-alert client-alert-error">{errorMsg}</div>}

          <form onSubmit={handleRegister}>
            <div className="client-form-group">
              <label className="client-label">Nama Lengkap *</label>
              <input
                type="text"
                className="client-input"
                placeholder="Nama lengkap Anda"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
              />
            </div>

            <div className="client-form-group">
              <label className="client-label">Email Aktif *</label>
              <input
                type="email"
                className="client-input"
                placeholder="email@perusahaan.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="client-form-grid">
              <div className="client-form-group">
                <label className="client-label">No. WhatsApp</label>
                <input
                  type="tel"
                  className="client-input"
                  placeholder="+62 8..."
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="client-form-group">
                <label className="client-label">Perusahaan / Bisnis</label>
                <input
                  type="text"
                  className="client-input"
                  placeholder="Opsional"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>
            </div>

            <div className="client-form-grid">
              <div className="client-form-group">
                <label className="client-label">Kata Sandi * (Min. 8)</label>
                <input
                  type="password"
                  className="client-input"
                  placeholder="Minimal 8 karakter"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  minLength={8}
                  required
                />
              </div>

              <div className="client-form-group">
                <label className="client-label">Konfirmasi Sandi *</label>
                <input
                  type="password"
                  className="client-input"
                  placeholder="Ulangi sandi"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  minLength={8}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="client-btn-gold"
              style={{ width: '100%', marginTop: '6px' }}
              disabled={loading}
            >
              {loading ? 'Mendaftarkan Akun...' : 'Daftar & Masuk'}
            </button>
          </form>

          <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '13px', color: '#94a3b8' }}>
            Sudah punya akun?{' '}
            <Link
              href={`/client/login${nextPath !== '/client' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
              style={{ color: '#dfb135', fontWeight: 600 }}
            >
              Masuk di sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClientRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="client-page-shell">
          <div className="client-container-narrow">
            <div className="client-card">Memuat formulir pendaftaran...</div>
          </div>
        </div>
      }
    >
      <ClientRegisterContent />
    </Suspense>
  );
}
