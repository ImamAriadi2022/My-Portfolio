'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase/client';
import { adminFetch } from '../../lib/adminFetch';
import '../order/order.css';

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

export default function ClientDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [tablePending, setTablePending] = useState(false);

  // Edit Profile State
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    company: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // Inline Testimonial Modal State
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    clientName: '',
    company: '',
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadDashboard = useCallback(async () => {
    try {
      const [profileRes, ordersRes] = await Promise.all([
        adminFetch('/api/client/profile').then((r) => r.json()),
        adminFetch('/api/orders').then((r) => r.json()),
      ]);

      if (profileRes.success && profileRes.data) {
        setProfile(profileRes.data);
        setProfileForm({
          fullName: profileRes.data.fullName || '',
          phone: profileRes.data.phone || '',
          company: profileRes.data.company || '',
        });
      }

      if (ordersRes.success) {
        setOrders(ordersRes.data || []);
        if (ordersRes.tablePending) setTablePending(true);
      }
    } catch (err) {
      console.error('Client dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      if (!data?.session) {
        router.replace('/client/login?next=/client');
        return;
      }

      loadDashboard();
    }

    init();
    return () => {
      active = false;
    };
  }, [router, loadDashboard]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/client/login');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const res = await adminFetch('/api/client/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menyimpan profil.');
      }

      setProfile(json.data);
      setEditingProfile(false);
      showToast('Profil pelanggan berhasil diperbarui.');
    } catch (err) {
      setProfileMsg(err.message || 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const openReviewForm = (order) => {
    setReviewOrder(order);
    setReviewForm({
      rating: 5,
      clientName: profile?.fullName || order.guest_name || '',
      company: profile?.company || order.company || '',
      comment: '',
    });
    setReviewError('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    setReviewError('');

    if (reviewForm.comment.trim().length < 10) {
      setReviewError('Ulasan testimoni minimal 10 karakter.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await adminFetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: reviewOrder.order_code,
          clientName: reviewForm.clientName.trim(),
          company: reviewForm.company.trim(),
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mengirim testimoni.');
      }

      setReviewOrder(null);
      showToast('Terima kasih! Testimoni Anda berhasil dipublikasikan.');
      loadDashboard();
    } catch (err) {
      setReviewError(err.message || 'Gagal mengirim testimoni.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="client-page-shell">
        <div className="client-container">
          <div className="client-card">Memuat dashboard pelanggan...</div>
        </div>
      </div>
    );
  }

  const isRepeatClient = orders.length >= 2;
  const activeCount = orders.filter((o) =>
    ['pending_review', 'confirmed', 'in_progress', 'review'].includes(o.status)
  ).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  return (
    <div className="client-page-shell">
      <div className="client-container">
        {toast && (
          <div className="client-alert client-alert-success" style={{ marginBottom: '16px' }}>
            {toast}
          </div>
        )}

        <div className="client-topbar">
          <Link href="/" className="client-back-link">
            ← Kembali ke Beranda
          </Link>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/order" className="client-btn-gold">
              + Buat Pesanan Baru
            </Link>
            <button
              type="button"
              onClick={() => setEditingProfile((prev) => !prev)}
              className="client-btn-outline"
            >
              {editingProfile ? 'Tutup Profil' : 'Edit Profil'}
            </button>
            <button type="button" onClick={handleLogout} className="client-btn-outline">
              Keluar
            </button>
          </div>
        </div>

        {/* Welcome & Loyalty Card */}
        <div className="client-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                <span className={isRepeatClient ? 'client-badge client-badge-green' : 'client-badge'}>
                  {isRepeatClient ? '★ Pelanggan Tetap' : 'Member Klien'}
                </span>
                {profile?.company && (
                  <span className="client-badge client-badge-muted">{profile.company}</span>
                )}
              </div>
              <h1 className="client-title">
                Halo, {profile?.fullName || profile?.email || 'Pelanggan'}!
              </h1>
              <p className="client-subtitle">
                {profile?.email}
                {profile?.phone ? ` • ${profile.phone}` : ''}
              </p>
            </div>

            <Link href="/order" className="client-btn-gold">
              Pesan Proyek Lagi
            </Link>
          </div>

          {editingProfile && (
            <form
              onSubmit={handleSaveProfile}
              style={{
                marginTop: '22px',
                paddingTop: '20px',
                borderTop: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {profileMsg && <div className="client-alert client-alert-error">{profileMsg}</div>}
              <div className="client-form-grid">
                <div className="client-form-group">
                  <label className="client-label">Nama Lengkap *</label>
                  <input
                    type="text"
                    className="client-input"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="client-form-group">
                  <label className="client-label">No. WhatsApp</label>
                  <input
                    type="tel"
                    className="client-input"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="client-form-group">
                <label className="client-label">Perusahaan / Bisnis</label>
                <input
                  type="text"
                  className="client-input"
                  value={profileForm.company}
                  onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                />
              </div>
              <button type="submit" className="client-btn-gold" disabled={savingProfile}>
                {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </form>
          )}
        </div>

        {/* Summary Stats */}
        <div className="client-stats-row">
          <div className="client-stat-box">
            <span className="client-stat-num">{orders.length}</span>
            <span className="client-stat-lbl">Total Pesanan Anda</span>
          </div>
          <div className="client-stat-box">
            <span className="client-stat-num">{activeCount}</span>
            <span className="client-stat-lbl">Proyek Aktif / Berjalan</span>
          </div>
          <div className="client-stat-box">
            <span className="client-stat-num">{completedCount}</span>
            <span className="client-stat-lbl">Proyek Selesai</span>
          </div>
        </div>

        {tablePending && (
          <div className="client-alert client-alert-error">
            Database pesanan belum diaktifkan (jalankan <code>supabase/extend3.sql</code> di Supabase SQL Editor).
          </div>
        )}

        {/* Order History List */}
        <div className="client-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
              Riwayat Pesanan Proyek
            </h2>
            <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>
              {orders.length} pesanan tercatat
            </span>
          </div>

          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 12px', color: '#94a3b8' }}>
              <p style={{ margin: '0 0 14px' }}>Anda belum memiliki pesanan proyek di akun ini.</p>
              <Link href="/order" className="client-btn-gold">
                Buat Pesanan Pertama Anda
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map((order) => {
                const badge = getStatusBadge(order.status);
                return (
                  <div
                    key={order.id}
                    style={{
                      background: '#090b10',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#dfb135' }}>
                          {order.order_code}
                        </div>
                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff', margin: '2px 0' }}>
                          {order.service_title}
                        </h3>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                          {order.agreed_price ? `Harga Deal: ${order.agreed_price}` : 'Harga belum ditentukan'}
                          {order.deadline ? ` • Deadline: ${order.deadline}` : ''}
                        </div>
                      </div>
                      <span className={badge.cls}>{badge.label}</span>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e1', marginBottom: '5px' }}>
                        <span>Progres</span>
                        <strong>{order.progress_percent}%</strong>
                      </div>
                      <div className="order-progress-track">
                        <div
                          className="order-progress-fill"
                          style={{ width: `${order.progress_percent}%` }}
                        />
                      </div>
                    </div>

                    {order.admin_notes && (
                      <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 12px', lineHeight: 1.5 }}>
                        <strong style={{ color: '#dfb135' }}>Catatan Developer:</strong> {order.admin_notes}
                      </p>
                    )}

                    {order.testimonial && (
                      <div
                        style={{
                          padding: '12px',
                          borderRadius: '10px',
                          background: 'rgba(201, 151, 0, 0.08)',
                          border: '1px solid rgba(201, 151, 0, 0.2)',
                          marginBottom: '12px',
                          fontSize: '12.5px',
                          color: '#e2e8f0',
                        }}
                      >
                        <div style={{ color: '#fbbf24', marginBottom: '4px' }}>
                          {'★'.repeat(order.testimonial.rating)}
                          {'☆'.repeat(5 - order.testimonial.rating)}
                        </div>
                        &ldquo;{order.testimonial.comment}&rdquo;
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <Link
                        href={`/order/track?code=${encodeURIComponent(order.order_code)}&token=${encodeURIComponent(order.tracking_token)}`}
                        className="client-btn-outline"
                        style={{ padding: '7px 14px', fontSize: '12.5px' }}
                      >
                        Detail Tracking
                      </Link>

                      {order.status === 'completed' && !order.testimonial && (
                        <button
                          type="button"
                          onClick={() => openReviewForm(order)}
                          className="client-btn-gold"
                          style={{ padding: '7px 14px', fontSize: '12.5px' }}
                        >
                          ★ Beri Testimoni
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Inline Review Modal */}
        {reviewOrder && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(4px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
            onClick={() => setReviewOrder(null)}
          >
            <div
              className="client-card"
              style={{ maxWidth: '520px', width: '100%', margin: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Beri Testimoni ({reviewOrder.order_code})
                </h3>
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="client-btn-outline"
                  style={{ padding: '4px 10px' }}
                >
                  ✕
                </button>
              </div>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 16px' }}>
                Proyek: <strong style={{ color: '#dfb135' }}>{reviewOrder.service_title}</strong>
              </p>

              {reviewError && <div className="client-alert client-alert-error">{reviewError}</div>}

              <form onSubmit={handleSubmitReview}>
                <div className="client-form-group">
                  <label className="client-label">Rating *</label>
                  <div className="star-rating-row">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        className={`star-rating-btn ${num <= reviewForm.rating ? 'active' : ''}`}
                        onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="client-form-grid">
                  <div className="client-form-group">
                    <label className="client-label">Nama Tampilan *</label>
                    <input
                      type="text"
                      className="client-input"
                      value={reviewForm.clientName}
                      onChange={(e) => setReviewForm({ ...reviewForm, clientName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="client-form-group">
                    <label className="client-label">Perusahaan / Jabatan</label>
                    <input
                      type="text"
                      className="client-input"
                      value={reviewForm.company}
                      onChange={(e) => setReviewForm({ ...reviewForm, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="client-form-group">
                  <label className="client-label">Ulasan Anda * (Min. 10 karakter)</label>
                  <textarea
                    className="client-textarea"
                    placeholder="Bagikan pengalaman dan kepuasan Anda terhadap hasil proyek..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setReviewOrder(null)}
                    className="client-btn-outline"
                  >
                    Batal
                  </button>
                  <button type="submit" className="client-btn-gold" disabled={submittingReview}>
                    {submittingReview ? 'Mengirim...' : 'Kirim & Publikasikan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
