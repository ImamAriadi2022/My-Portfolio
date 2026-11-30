'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { adminFetch } from '../../lib/adminFetch';
import '../admin/admin.css';

export default function SeedAdminPage() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [status, setStatus] = useState({
    hasUsers: true,
    setupSecretRequired: false,
    isAdminAuthenticated: false,
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [seedSecret, setSeedSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdUser, setCreatedUser] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadSeedStatus() {
      try {
        const res = await adminFetch('/api/seed');
        const json = await res.json();
        if (!active) return;

        if (!res.ok || !json.success) {
          throw new Error(json.error || 'Gagal memeriksa status seeder.');
        }

        setStatus({
          hasUsers: Boolean(json.hasUsers),
          setupSecretRequired: Boolean(json.setupSecretRequired),
          isAdminAuthenticated: Boolean(json.isAdminAuthenticated),
        });
      } catch (err) {
        if (active) {
          setStatusError(err.message || 'Gagal terhubung ke server seeder.');
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    }

    loadSeedStatus();
    return () => {
      active = false;
    };
  }, []);

  const isLocked =
    status.hasUsers &&
    !status.isAdminAuthenticated &&
    !status.setupSecretRequired;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMsg('Email admin wajib diisi.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Kata sandi minimal harus 8 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    if (status.setupSecretRequired && !status.isAdminAuthenticated && !seedSecret.trim()) {
      setErrorMsg('Kode Seed Secret wajib diisi.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await adminFetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: trimmedEmail,
          password,
          seedSecret: seedSecret.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal membuat akun admin.');
      }

      setCreatedUser(json.data);
      setPassword('');
      setConfirmPassword('');
      setSeedSecret('');
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat membuat akun admin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card" style={{ maxWidth: '470px' }}>
        <div className="admin-login-header" style={{ marginBottom: '22px' }}>
          <div className="admin-login-logo">IA</div>
          <h2 className="admin-login-title">Admin User Seeder</h2>
          <p className="admin-login-sub">
            Inisialisasi atau tambah akun administrator Supabase Auth
          </p>
        </div>

        {statusLoading ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                border: '3px solid rgba(40,167,69,0.2)',
                borderTopColor: '#28a745',
                borderRadius: '50%',
                animation: 'seedSpin 0.8s linear infinite',
                margin: '0 auto 14px',
              }}
            />
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
              Memeriksa status akun admin...
            </p>
            <style jsx>{`
              @keyframes seedSpin {
                to {
                  transform: rotate(360deg);
                }
              }
            `}</style>
          </div>
        ) : statusError ? (
          <div>
            <div className="admin-alert admin-alert-danger">
              <span>{statusError}</span>
            </div>
            <Link
              href="/admin/login"
              className="admin-btn-secondary"
              style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
            >
              Kembali ke Login Admin
            </Link>
          </div>
        ) : createdUser ? (
          <div style={{ textAlign: 'center' }}>
            <div className="admin-alert admin-alert-success" style={{ justifyContent: 'center', textAlign: 'left' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>
                Akun admin <strong>{createdUser.email}</strong> berhasil dibuat dan sudah terkonfirmasi otomatis!
              </span>
            </div>

            <Link
              href="/admin/login"
              className="admin-btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', textDecoration: 'none' }}
            >
              Lanjut ke Login Admin
            </Link>
          </div>
        ) : isLocked ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '12px',
                padding: '18px',
                marginBottom: '20px',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#fbbf24', marginBottom: '6px' }}>
                Seeder Terkunci
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6 }}>
                Akun admin sudah terdaftar di sistem, sehingga pembuatan akun publik dinonaktifkan demi keamanan. Silakan login terlebih dahulu jika ingin menambah admin baru.
              </p>
            </div>

            <Link
              href="/admin/login"
              className="admin-btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', textDecoration: 'none' }}
            >
              Masuk ke Admin Login
            </Link>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
              <span
                className="admin-sidebar-badge"
                style={{
                  padding: '4px 12px',
                  fontSize: '12px',
                }}
              >
                {!status.hasUsers
                  ? 'Inisialisasi Awal (0 User)'
                  : status.isAdminAuthenticated
                    ? 'Mode Admin Terautentikasi — Tambah User'
                    : 'Tambah User dengan Seed Secret'}
              </span>
            </div>

            {errorMsg && (
              <div className="admin-alert admin-alert-danger">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-form-group">
                <label className="admin-label">Nama Lengkap (Opsional)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Imam Ariadi"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Email Admin *</label>
                <input
                  type="email"
                  className="admin-input"
                  placeholder="admin@imamdev.my.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="admin-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="admin-label">Kata Sandi * (Min. 8 karakter)</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#34ce57',
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: 0,
                      marginBottom: '6px',
                    }}
                  >
                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="admin-input"
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Konfirmasi Kata Sandi *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="admin-input"
                  placeholder="Ulangi kata sandi"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              {status.setupSecretRequired && !status.isAdminAuthenticated && (
                <div className="admin-form-group">
                  <label className="admin-label">Kode Seed Secret *</label>
                  <input
                    type="password"
                    className="admin-input"
                    placeholder="Masukkan SEED_SECRET server"
                    value={seedSecret}
                    onChange={(e) => setSeedSecret(e.target.value)}
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="admin-btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '8px' }}
                disabled={submitting}
              >
                {submitting ? 'Membuat Akun Admin...' : 'Buat Akun Admin'}
              </button>
            </form>

            <div style={{ marginTop: '16px', textAlign: 'center' }}>
              <Link
                href="/admin/login"
                style={{ fontSize: '12px', color: '#94a3b8', textDecoration: 'none' }}
              >
                Sudah punya akun? Masuk di /admin/login →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
