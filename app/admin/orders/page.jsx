'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../lib/adminFetch';

const STATUS_OPTIONS = [
  { value: 'pending_review', label: 'Menunggu Konfirmasi' },
  { value: 'confirmed', label: 'Disetujui (Deal)' },
  { value: 'in_progress', label: 'Sedang Dikerjakan' },
  { value: 'review', label: 'Review / Revisi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'completed':
      return 'admin-badge admin-badge-green';
    case 'in_progress':
      return 'admin-badge admin-badge-blue';
    case 'confirmed':
    case 'review':
      return 'admin-badge admin-badge-amber';
    default:
      return 'admin-badge admin-badge-muted';
  }
}

function normalizeWaPhone(rawPhone) {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  return digits;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tablePending, setTablePending] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Edit Modal
  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState({
    status: 'pending_review',
    progress_percent: 0,
    agreed_price: '',
    deadline: '',
    admin_notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete Modal
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/orders');
      const json = await res.json();
      if (json.success) {
        setOrders(json.data || []);
        if (json.tablePending) setTablePending(true);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      o.order_code?.toLowerCase().includes(q) ||
      o.guest_name?.toLowerCase().includes(q) ||
      o.guest_email?.toLowerCase().includes(q) ||
      o.service_title?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openEditModal = (order) => {
    setEditingOrder(order);
    setEditForm({
      status: order.status || 'pending_review',
      progress_percent: Number(order.progress_percent ?? 0),
      agreed_price: order.agreed_price || '',
      deadline: order.deadline || '',
      admin_notes: order.admin_notes || '',
    });
    setFormError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;

    setSaving(true);
    setFormError('');
    try {
      const res = await adminFetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingOrder.id,
          ...editForm,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal memperbarui pesanan.');
      }

      showToast(`Pesanan ${editingOrder.order_code} berhasil diperbarui!`);
      setEditingOrder(null);
      loadOrders();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/orders?id=${deleteId}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menghapus pesanan.');
      }

      showToast('Pesanan berhasil dihapus.');
      setDeleteId(null);
      loadOrders();
    } catch (err) {
      alert(err.message || 'Gagal menghapus pesanan.');
    } finally {
      setDeleting(false);
    }
  };

  const getTrackUrl = (order) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/order/track?code=${encodeURIComponent(order.order_code)}&token=${encodeURIComponent(order.tracking_token)}`;
  };

  const handleCopyTrackLink = (order) => {
    const url = getTrackUrl(order);
    navigator.clipboard.writeText(url);
    showToast(`Link tracking ${order.order_code} disalin!`);
  };

  const getWhatsAppUpdateUrl = (order) => {
    const trackUrl = getTrackUrl(order);
    const phone = normalizeWaPhone(order.guest_phone);
    const statusLabel =
      STATUS_OPTIONS.find((s) => s.value === order.status)?.label || order.status;

    const text =
      order.status === 'completed' && !order.testimonial
        ? `Halo Kak ${order.guest_name}! Proyek "${order.service_title}" (${order.order_code}) sudah *SELESAI* 🎉\n\nSilakan cek hasil & berikan ulasan testimoni Anda melalui tautan resmi berikut:\n${trackUrl}\n\nTerima kasih sudah mempercayakan proyek ini kepada saya!`
        : `Halo Kak ${order.guest_name}, update progres pesanan *${order.order_code}* (${order.service_title}):\n• Status: ${statusLabel}\n• Progres: ${order.progress_percent}%\n${order.admin_notes ? `• Catatan: ${order.admin_notes}\n` : ''}\nPantau detail progres di sini:\n${trackUrl}`;

    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div>
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            background: '#12141c',
            border: '1px solid rgba(40, 167, 69, 0.4)',
            borderRadius: '10px',
            padding: '12px 20px',
            color: '#34ce57',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          {toast}
        </div>
      )}

      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px', color: '#ffffff' }}>
          Manajemen Pesanan Proyek
        </h2>
        <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>
          Kelola pesanan dari pelanggan Member &amp; Guest, perbarui progres pengerjaan, dan kirim tautan tracking/testimoni via WhatsApp.
        </p>
      </div>

      {tablePending && (
        <div className="admin-alert admin-alert-danger" style={{ marginBottom: '20px' }}>
          <span>
            Tabel <code>orders</code> belum tersedia di Supabase. Jalankan file{' '}
            <code>supabase/extend3.sql</code> di Supabase SQL Editor.
          </span>
        </div>
      )}

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrapper">
          <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="admin-search-input"
            placeholder="Cari kode order, nama klien, email, atau proyek..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="admin-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Semua Status</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Kode &amp; Proyek</th>
                <th>Klien &amp; Tipe</th>
                <th>Harga Deal / Deadline</th>
                <th>Status &amp; Progres</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    Memuat daftar pesanan...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Belum ada pesanan proyek yang ditemukan.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const statusLabel =
                    STATUS_OPTIONS.find((s) => s.value === order.status)?.label || order.status;
                  return (
                    <tr key={order.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#34ce57', fontSize: '12px' }}>
                          {order.order_code}
                        </div>
                        <div style={{ fontWeight: 600, color: '#ffffff', marginTop: '2px' }}>
                          {order.service_title}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          {new Date(order.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: '#ffffff' }}>{order.guest_name}</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{order.guest_email}</div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                          <span
                            className={
                              order.client_id
                                ? 'admin-badge admin-badge-blue'
                                : 'admin-badge admin-badge-muted'
                            }
                          >
                            {order.client_id ? 'Member' : 'Guest'}
                          </span>
                          {order.testimonial && (
                            <span className="admin-badge admin-badge-green">
                              ★ {order.testimonial.rating}/5 Diulas
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 500 }}>
                          {order.agreed_price || '-'}
                        </div>
                        <div style={{ color: '#94a3b8', fontSize: '11.5px', marginTop: '2px' }}>
                          Deadline: {order.deadline || 'Fleksibel'}
                        </div>
                      </td>

                      <td>
                        <span className={getStatusBadgeClass(order.status)}>{statusLabel}</span>
                        <div style={{ marginTop: '8px', minWidth: '120px' }}>
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '3px' }}>
                            Progres: {order.progress_percent}%
                          </div>
                          <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${order.progress_percent}%`,
                                height: '100%',
                                background: '#28a745',
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => handleCopyTrackLink(order)}
                            title="Salin Link Tracking & Testimoni"
                          >
                            Salin Link
                          </button>

                          <a
                            href={getWhatsAppUpdateUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px', color: '#4ade80', borderColor: 'rgba(74, 222, 128, 0.35)' }}
                            title="Kirim Update / Link Testimoni via WA"
                          >
                            WA Update
                          </a>

                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => openEditModal(order)}
                          >
                            Kelola
                          </button>

                          <button
                            type="button"
                            className="admin-btn-danger"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => setDeleteId(order.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Order Modal */}
      {editingOrder && (
        <div className="admin-modal-overlay" onClick={() => setEditingOrder(null)}>
          <div className="admin-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                Kelola Pesanan {editingOrder.order_code}
              </h3>
              <button className="admin-modal-close" onClick={() => setEditingOrder(null)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="admin-modal-body">
                {formError && <div className="admin-alert admin-alert-danger">{formError}</div>}

                <div
                  style={{
                    background: '#0a0b10',
                    border: '1px solid #232734',
                    borderRadius: '10px',
                    padding: '14px',
                    marginBottom: '18px',
                    fontSize: '13px',
                    color: '#cbd5e1',
                    lineHeight: 1.6,
                  }}
                >
                  <div><strong style={{ color: '#fff' }}>Proyek:</strong> {editingOrder.service_title}</div>
                  <div>
                    <strong style={{ color: '#fff' }}>Klien:</strong> {editingOrder.guest_name} ({editingOrder.guest_email}
                    {editingOrder.guest_phone ? ` / ${editingOrder.guest_phone}` : ''})
                  </div>
                  {editingOrder.reference_url && (
                    <div>
                      <strong style={{ color: '#fff' }}>Referensi:</strong>{' '}
                      <a href={editingOrder.reference_url} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa' }}>
                        {editingOrder.reference_url}
                      </a>
                    </div>
                  )}
                  <div style={{ marginTop: '8px' }}>
                    <strong style={{ color: '#fff' }}>Brief Klien:</strong>
                    <div style={{ whiteSpace: 'pre-wrap', marginTop: '4px', color: '#94a3b8' }}>
                      {editingOrder.brief}
                    </div>
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Status Pesanan</label>
                    <select
                      className="admin-select"
                      value={editForm.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value;
                        setEditForm((prev) => ({
                          ...prev,
                          status: nextStatus,
                          progress_percent:
                            nextStatus === 'completed' ? 100 : prev.progress_percent,
                        }));
                      }}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">
                      Progres Pengerjaan ({editForm.progress_percent}%)
                    </label>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={editForm.progress_percent}
                        onChange={(e) =>
                          setEditForm({ ...editForm, progress_percent: Number(e.target.value) })
                        }
                        style={{ flex: 1 }}
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="admin-input"
                        style={{ width: '74px' }}
                        value={editForm.progress_percent}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            progress_percent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Kesepakatan Harga (Deal)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Contoh: Rp 3.200.000"
                      value={editForm.agreed_price}
                      onChange={(e) => setEditForm({ ...editForm, agreed_price: e.target.value })}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Deadline</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Contoh: 20 Januari 2027"
                      value={editForm.deadline}
                      onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Catatan Progres untuk Klien</label>
                  <textarea
                    className="admin-textarea"
                    placeholder="Contoh: Modul autentikasi dan dashboard admin selesai 80%, lanjut integrasi laporan PDF."
                    value={editForm.admin_notes}
                    onChange={(e) => setEditForm({ ...editForm, admin_notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setEditingOrder(null)}
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="admin-btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="admin-modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="admin-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Hapus Pesanan?</h3>
              <button className="admin-modal-close" onClick={() => setDeleteId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '14px' }}>
                Data pesanan ini akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
              >
                Batal
              </button>
              <button
                type="button"
                className="admin-btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
