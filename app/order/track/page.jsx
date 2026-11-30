'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { adminFetch } from '../../../lib/adminFetch';
import '../order.css';

const ORDER_STEPS = [
  { key: 'pending_review', label: 'Menunggu Konfirmasi' },
  { key: 'confirmed', label: 'Disetujui (Deal)' },
  { key: 'in_progress', label: 'Dikerjakan' },
  { key: 'review', label: 'Review / Revisi' },
  { key: 'completed', label: 'Selesai' },
];

function getStatusBadge(status) {
  switch (status) {
    case 'completed':
      return { label: 'Selesai', cls: 'client-badge client-badge-green' };
    case 'in_progress':
      return { label: 'Sedang Dikerjakan', cls: 'client-badge client-badge-blue' };
    case 'review':
      return { label: 'Review / Revisi', cls: 'client-badge' };
    case 'confirmed':
      return { label: 'Disetujui (Deal)', cls: 'client-badge' };
    case 'cancelled':
      return { label: 'Dibatalkan', cls: 'client-badge client-badge-danger' };
    default:
      return { label: 'Menunggu Konfirmasi', cls: 'client-badge client-badge-muted' };
  }
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';
  const initialToken = searchParams.get('token') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [emailInput, setEmailInput] = useState('');
  const [tokenInput, setTokenInput] = useState(initialToken);

  const [loading, setLoading] = useState(Boolean(initialCode && initialToken));
  const [lookupError, setLookupError] = useState('');
  const [order, setOrder] = useState(null);

  // Testimonial Form State
  const [rating, setRating] = useState(5);
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchOrder = useCallback(async ({ code, token, email }) => {
    setLoading(true);
    setLookupError('');
    try {
      const qs = new URLSearchParams({ code: code.trim().toUpperCase() });
      if (token) qs.set('token', token.trim());
      if (email) qs.set('email', email.trim());

      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Pesanan tidak ditemukan.');
      }

      setOrder(json.data);
      setClientName(json.data.guest_name || '');
      setCompany(json.data.company || '');
    } catch (err) {
      setOrder(null);
      setLookupError(err.message || 'Gagal melacak pesanan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode && initialToken) {
      fetchOrder({ code: initialCode, token: initialToken });
    }
  }, [initialCode, initialToken, fetchOrder]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    if (!codeInput.trim() || (!emailInput.trim() && !tokenInput.trim())) {
      setLookupError('Masukkan Kode Order dan Email pemesan Anda.');
      return;
    }
    fetchOrder({ code: codeInput, email: emailInput, token: tokenInput });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!order) return;
    setReviewError('');
    setReviewSuccess('');

    if (comment.trim().length < 10) {
      setReviewError('Ulasan testimoni minimal 10 karakter.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await adminFetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.order_code,
          trackingToken: order.trackingToken || tokenInput,
          clientName: clientName.trim(),
          company: company.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mengirim testimoni.');
      }

      setReviewSuccess('Terima kasih! Testimoni Anda sudah langsung tampil di halaman utama.');
      setOrder((prev) => ({
        ...prev,
        testimonial: json.data,
        canSubmitTestimonial: false,
      }));
    } catch (err) {
      setReviewError(err.message || 'Terjadi kesalahan saat mengirim testimoni.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const currentStepIdx = order
    ? ORDER_STEPS.findIndex((s) => s.key === order.status)
    : -1;
  const badge = order ? getStatusBadge(order.status) : null;

  return (
    <div className="client-page-shell">
      <div className="client-container">
        <div className="client-topbar">
          <Link href="/" className="client-back-link">
            ← Kembali ke Beranda
          </Link>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/order" className="client-btn-outline">
              Buat Pesanan Baru
            </Link>
            <Link href="/client" className="client-btn-gold">
              Portal Pelanggan
            </Link>
          </div>
        </div>

        <div className="client-card">
          <div className="client-header-block">
            <span className="client-badge" style={{ marginBottom: '12px' }}>
              Tracking &amp; Testimoni Proyek
            </span>
            <h1 className="client-title">Lacak Progres Pesanan</h1>
            <p className="client-subtitle">
              Pantau status pengerjaan proyek Anda secara transparan dan berikan ulasan setelah proyek selesai.
            </p>
          </div>

          <form onSubmit={handleLookupSubmit}>
            {lookupError && <div className="client-alert client-alert-error">{lookupError}</div>}
            <div className="client-form-grid">
              <div className="client-form-group">
                <label className="client-label">Kode Order *</label>
                <input
                  type="text"
                  className="client-input"
                  placeholder="Contoh: ORD-2026-A1B2C3"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  required
                />
              </div>

              <div className="client-form-group">
                <label className="client-label">Email Pemesan *</label>
                <input
                  type="email"
                  className="client-input"
                  placeholder="Email yang dipakai saat memesan"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setTokenInput('');
                  }}
                  required={!tokenInput}
                />
              </div>
            </div>

            <button type="submit" className="client-btn-gold" disabled={loading}>
              {loading ? 'Mencari Pesanan...' : 'Cek Status Pesanan'}
            </button>
          </form>
        </div>

        {order && (
          <div className="client-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Kode Pesanan</div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#dfb135', margin: '2px 0 4px' }}>
                  {order.order_code}
                </h2>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff' }}>
                  {order.service_title}
                </div>
              </div>
              {badge && <span className={badge.cls}>{badge.label}</span>}
            </div>

            {order.status === 'cancelled' ? (
              <div className="client-alert client-alert-error">
                Pesanan ini berstatus <strong>Dibatalkan</strong>. Hubungi admin via WhatsApp jika ada pertanyaan.
              </div>
            ) : (
              <div className="order-stepper">
                {ORDER_STEPS.map((step, idx) => {
                  const isDone = currentStepIdx > idx || order.status === 'completed';
                  const isCurrent = currentStepIdx === idx && order.status !== 'completed';
                  return (
                    <div
                      key={step.key}
                      className={`order-step-item ${isCurrent ? 'current' : isDone ? 'done' : ''}`}
                    >
                      {step.label}
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ margin: '18px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#cbd5e1', marginBottom: '6px' }}>
                <span>Progres Pengerjaan</span>
                <strong>{order.progress_percent}%</strong>
              </div>
              <div className="order-progress-track">
                <div
                  className="order-progress-fill"
                  style={{ width: `${order.progress_percent}%` }}
                />
              </div>
            </div>

            <div className="client-form-grid" style={{ marginTop: '18px', fontSize: '13.5px', color: '#cbd5e1' }}>
              <div>
                <strong>Pemesan:</strong> {order.guest_name}
                {order.company ? ` (${order.company})` : ''}
              </div>
              <div>
                <strong>Harga Deal:</strong> {order.agreed_price || 'Menunggu kesepakatan'}
              </div>
              <div>
                <strong>Deadline:</strong> {order.deadline || 'Fleksibel'}
              </div>
              <div>
                <strong>Tanggal Order:</strong>{' '}
                {new Date(order.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
            </div>

            {order.admin_notes && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(201, 151, 0, 0.08)',
                  border: '1px solid rgba(201, 151, 0, 0.25)',
                  fontSize: '13px',
                  color: '#f1f5f9',
                }}
              >
                <strong style={{ color: '#dfb135', display: 'block', marginBottom: '4px' }}>
                  Catatan Progres dari Developer:
                </strong>
                {order.admin_notes}
              </div>
            )}

            {/* Testimonial Section */}
            <div style={{ marginTop: '24px', paddingTop: '22px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              {reviewSuccess && <div className="client-alert client-alert-success">{reviewSuccess}</div>}

              {order.testimonial ? (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 10px' }}>
                    Testimoni Anda untuk Proyek Ini
                  </h3>
                  <div
                    style={{
                      background: '#090b10',
                      border: '1px solid rgba(201, 151, 0, 0.25)',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div style={{ color: '#fbbf24', fontSize: '16px', marginBottom: '6px' }}>
                      {'★'.repeat(order.testimonial.rating)}
                      {'☆'.repeat(5 - order.testimonial.rating)}
                    </div>
                    <p style={{ margin: '0 0 8px', color: '#e2e8f0', fontSize: '13.5px', lineHeight: 1.6 }}>
                      &ldquo;{order.testimonial.comment}&rdquo;
                    </p>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      — {order.testimonial.client_name}
                      {order.testimonial.company ? `, ${order.testimonial.company}` : ''}
                    </div>
                  </div>
                </div>
              ) : order.canSubmitTestimonial ? (
                <form onSubmit={handleReviewSubmit}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#dfb135', margin: '0 0 6px' }}>
                    Proyek Selesai — Berikan Testimoni Anda
                  </h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 16px' }}>
                    Ulasan Anda akan langsung tampil pada halaman portofolio Imam Ariadi.
                  </p>

                  {reviewError && <div className="client-alert client-alert-error">{reviewError}</div>}

                  <div className="client-form-group">
                    <label className="client-label">Rating Kepuasan *</label>
                    <div className="star-rating-row">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`star-rating-btn ${num <= rating ? 'active' : ''}`}
                          onClick={() => setRating(num)}
                          aria-label={`${num} bintang`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="client-form-grid">
                    <div className="client-form-group">
                      <label className="client-label">Nama Anda *</label>
                      <input
                        type="text"
                        className="client-input"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="client-form-group">
                      <label className="client-label">Perusahaan / Jabatan (Opsional)</label>
                      <input
                        type="text"
                        className="client-input"
                        placeholder="Contoh: Owner Toko Berkah"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="client-form-group">
                    <label className="client-label">Ulasan Anda * (Min. 10 karakter)</label>
                    <textarea
                      className="client-textarea"
                      placeholder="Ceritakan pengalaman bekerja sama dan hasil proyek Anda..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="client-btn-gold" disabled={submittingReview}>
                    {submittingReview ? 'Mengirim Testimoni...' : 'Kirim & Publikasikan Testimoni'}
                  </button>
                </form>
              ) : (
                <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>
                  Form testimoni akan terbuka otomatis setelah proyek berstatus <strong>Selesai</strong>.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="client-page-shell">
          <div className="client-container">
            <div className="client-card">Memuat pelacakan pesanan...</div>
          </div>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
