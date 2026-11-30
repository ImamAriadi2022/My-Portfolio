'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { supabase } from '../../lib/supabase/client';
import { adminFetch } from '../../lib/adminFetch';
import pricingJson from '../../src/data/pricingData.json';
import './order.css';

function OrderFormContent() {
  const searchParams = useSearchParams();
  const initialPkgParam = searchParams.get('package') || '';
  const packages = pricingJson.packages || [];

  const matchedInitPkg = packages.find((p) => p.id === initialPkgParam);

  const [authChecked, setAuthChecked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileName, setProfileName] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    packageId: matchedInitPkg ? matchedInitPkg.id : 'custom',
    serviceTitle: matchedInitPkg ? matchedInitPkg.name : '',
    agreedPrice: '',
    deadline: '',
    brief: '',
    referenceUrl: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderResult, setOrderResult] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (matchedInitPkg) {
      setFormData((prev) => ({
        ...prev,
        packageId: matchedInitPkg.id,
        serviceTitle: prev.serviceTitle || matchedInitPkg.name,
      }));
    }
  }, [initialPkgParam]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;

    async function loadSessionProfile() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;

        if (data?.session) {
          setIsLoggedIn(true);
          const res = await adminFetch('/api/client/profile');
          const json = await res.json();
          if (active && res.ok && json.success && json.data) {
            setProfileName(json.data.fullName || json.data.email || '');
            setFormData((prev) => ({
              ...prev,
              name: prev.name || json.data.fullName || '',
              email: prev.email || json.data.email || '',
              phone: prev.phone || json.data.phone || '',
              company: prev.company || json.data.company || '',
            }));
          }
        }
      } catch {
        // Ignore profile preload error and allow manual input
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    loadSessionProfile();
    return () => {
      active = false;
    };
  }, []);

  const selectedPackageObj = packages.find((p) => p.id === formData.packageId);

  const handlePackageChange = (newPackageId) => {
    const pkg = packages.find((p) => p.id === newPackageId);
    setFormData((prev) => ({
      ...prev,
      packageId: newPackageId,
      serviceTitle: pkg ? pkg.name : newPackageId === 'custom' ? '' : prev.serviceTitle,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.serviceTitle.trim() ||
      !formData.brief.trim()
    ) {
      setErrorMsg('Mohon lengkapi nama, email, nama proyek/layanan, dan detail brief.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        packageId: formData.packageId === 'custom' ? null : formData.packageId,
      };

      const res = await adminFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mencatat pesanan proyek.');
      }

      setOrderResult(json);
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat mengirim pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTracking = () => {
    if (!orderResult?.trackingPath || typeof window === 'undefined') return;
    const fullUrl = `${window.location.origin}${orderResult.trackingPath}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="client-page-shell">
      <div className="client-container">
        <div className="client-topbar">
          <Link href="/" className="client-back-link">
            ← Kembali ke Beranda
          </Link>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/order/track" className="client-btn-outline">
              Lacak Pesanan
            </Link>
            {authChecked && isLoggedIn ? (
              <Link href="/client" className="client-btn-gold">
                Dashboard Pelanggan
              </Link>
            ) : (
              <Link href="/client/login?next=/order" className="client-btn-outline">
                Login Pelanggan
              </Link>
            )}
          </div>
        </div>

        <div className="client-card">
          <div className="client-header-block">
            <span className="client-badge" style={{ marginBottom: '12px' }}>
              Form Pemesanan Resmi
            </span>
            <h1 className="client-title">Buat Pesanan Proyek</h1>
            <p className="client-subtitle">
              Sudah diskusi &amp; deal harga via WhatsApp atau ingin langsung mengajukan brief proyek? Catat detail pesanan Anda di sini agar progres pengerjaan bisa dipantau secara transparan.
            </p>
          </div>

          {!orderResult && authChecked && (
            <div className="client-banner">
              {isLoggedIn ? (
                <>
                  <span>
                    Masuk sebagai <strong>{profileName || formData.email}</strong>. Pesanan ini otomatis tersimpan ke riwayat akun pelanggan tetap Anda.
                  </span>
                  <Link href="/client" className="client-btn-outline" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                    Lihat Riwayat Pesanan →
                  </Link>
                </>
              ) : (
                <>
                  <span>
                    <strong>Pelanggan tetap?</strong> Login agar data terisi otomatis &amp; riwayat proyek tersimpan di akun Anda — atau langsung isi form di bawah sebagai <strong>Guest</strong>.
                  </span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Link href="/client/login?next=/order" className="client-btn-outline" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                      Login
                    </Link>
                    <Link href="/client/register?next=/order" className="client-btn-gold" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                      Daftar Akun
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {orderResult ? (
            <div>
              <div className="client-alert client-alert-success">
                <strong>Pesanan Berhasil Dicatat!</strong> Simpan kode order dan tautan tracking di bawah ini untuk memantau progres dan mengisi testimoni setelah proyek selesai.
              </div>

              <div
                style={{
                  background: '#090b10',
                  border: '1px solid rgba(201, 151, 0, 0.35)',
                  borderRadius: '14px',
                  padding: '22px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                  KODE PESANAN ANDA
                </div>
                <div style={{ fontSize: '26px', fontWeight: 700, color: '#dfb135', letterSpacing: '1px', marginBottom: '12px' }}>
                  {orderResult.data.order_code}
                </div>
                <div style={{ fontSize: '13.5px', color: '#e2e8f0', lineHeight: 1.7 }}>
                  <div><strong>Proyek / Layanan:</strong> {orderResult.data.service_title}</div>
                  {orderResult.data.agreed_price && (
                    <div><strong>Kesepakatan Harga:</strong> {orderResult.data.agreed_price}</div>
                  )}
                  {orderResult.data.deadline && (
                    <div><strong>Target Deadline:</strong> {orderResult.data.deadline}</div>
                  )}
                  <div><strong>Status:</strong> Menunggu Konfirmasi Admin</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {orderResult.whatsappUrl && (
                  <a
                    href={orderResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="client-btn-wa"
                  >
                    Konfirmasi Pesanan via WhatsApp
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCopyTracking}
                  className="client-btn-outline"
                >
                  {copiedLink ? 'Link Tracking Tersalin!' : 'Salin Link Tracking'}
                </button>

                <Link href={orderResult.trackingPath} className="client-btn-gold">
                  Buka Halaman Tracking
                </Link>

                {isLoggedIn && (
                  <Link href="/client" className="client-btn-outline">
                    Ke Dashboard Pelanggan
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {errorMsg && <div className="client-alert client-alert-error">{errorMsg}</div>}

              <div className="client-form-grid">
                <div className="client-form-group">
                  <label className="client-label">Nama Lengkap *</label>
                  <input
                    type="text"
                    className="client-input"
                    placeholder="Nama lengkap Anda"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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

                <div className="client-form-group">
                  <label className="client-label">Nomor WhatsApp</label>
                  <input
                    type="tel"
                    className="client-input"
                    placeholder="+62 8..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="client-form-group">
                  <label className="client-label">Perusahaan / Bisnis / Instansi (Opsional)</label>
                  <input
                    type="text"
                    className="client-input"
                    placeholder="Contoh: PT Maju Jaya / UMKM Kopi"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>

                <div className="client-form-group">
                  <label className="client-label">Pilih Paket Layanan</label>
                  <select
                    className="client-select"
                    value={formData.packageId}
                    onChange={(e) => handlePackageChange(e.target.value)}
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.price})
                      </option>
                    ))}
                    <option value="custom">Custom / Proyek Lainnya</option>
                  </select>
                </div>

                <div className="client-form-group">
                  <label className="client-label">Judul / Nama Proyek *</label>
                  <input
                    type="text"
                    className="client-input"
                    placeholder="Contoh: Website Company Profile & Katalog"
                    value={formData.serviceTitle}
                    onChange={(e) => setFormData({ ...formData, serviceTitle: e.target.value })}
                    required
                  />
                </div>

                <div className="client-form-group">
                  <label className="client-label">Kesepakatan Harga (Jika Sudah Deal di WA)</label>
                  <input
                    type="text"
                    className="client-input"
                    placeholder={
                      selectedPackageObj
                        ? `Referensi: ${selectedPackageObj.price} (atau isi nominal deal)`
                        : 'Contoh: Rp 2.500.000 (atau kosongkan)'
                    }
                    value={formData.agreedPrice}
                    onChange={(e) => setFormData({ ...formData, agreedPrice: e.target.value })}
                  />
                </div>

                <div className="client-form-group">
                  <label className="client-label">Target Deadline / Estimasi Waktu</label>
                  <input
                    type="text"
                    className="client-input"
                    placeholder={
                      selectedPackageObj?.timeline
                        ? `Estimasi paket: ${selectedPackageObj.timeline}`
                        : 'Contoh: 2 minggu / 15 Januari 2027'
                    }
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className="client-form-group">
                <label className="client-label">Link Referensi / Desain / Dokumen (Opsional)</label>
                <input
                  type="url"
                  className="client-input"
                  placeholder="https://figma.com/... atau https://drive.google.com/..."
                  value={formData.referenceUrl}
                  onChange={(e) => setFormData({ ...formData, referenceUrl: e.target.value })}
                />
              </div>

              <div className="client-form-group">
                <label className="client-label">Detail Brief &amp; Fitur yang Dibutuhkan *</label>
                <textarea
                  className="client-textarea"
                  placeholder="Jelaskan kebutuhan fitur, alur halaman, hasil kesepakatan diskusi di WhatsApp, atau catatan penting lainnya..."
                  value={formData.brief}
                  onChange={(e) => setFormData({ ...formData, brief: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px', flexWrap: 'wrap' }}>
                <Link href="/" className="client-btn-outline">
                  Batal
                </Link>
                <button type="submit" className="client-btn-gold" disabled={submitting}>
                  {submitting ? 'Menyimpan Pesanan...' : 'Kirim & Catat Pesanan'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="client-page-shell">
          <div className="client-container">
            <div className="client-card">Memuat form pemesanan...</div>
          </div>
        </div>
      }
    >
      <OrderFormContent />
    </Suspense>
  );
}
