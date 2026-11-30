'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../lib/adminFetch';

const INITIAL_FORM = {
  id: null,
  client_name: '',
  company: '',
  project_title: '',
  rating: 5,
  comment: '',
  is_published: true,
};

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tablePending, setTablePending] = useState(false);
  const [search, setSearch] = useState('');
  const [publishFilter, setPublishFilter] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete State
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/testimonials');
      const json = await res.json();
      if (json.success) {
        setTestimonials(json.data || []);
        if (json.tablePending) setTablePending(true);
      }
    } catch (err) {
      console.error('Failed to load testimonials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const filtered = testimonials.filter((t) => {
    const matchesPublish =
      publishFilter === 'all' ||
      (publishFilter === 'published' && t.is_published) ||
      (publishFilter === 'hidden' && !t.is_published);
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      t.client_name?.toLowerCase().includes(q) ||
      t.company?.toLowerCase().includes(q) ||
      t.project_title?.toLowerCase().includes(q) ||
      t.comment?.toLowerCase().includes(q);
    return matchesPublish && matchesSearch;
  });

  const openCreateModal = () => {
    setFormData(INITIAL_FORM);
    setIsEditing(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setFormData({
      id: t.id,
      client_name: t.client_name || '',
      company: t.company || '',
      project_title: t.project_title || '',
      rating: Number(t.rating || 5),
      comment: t.comment || '',
      is_published: Boolean(t.is_published),
    });
    setIsEditing(true);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.client_name.trim() || !formData.project_title.trim() || !formData.comment.trim()) {
      setFormError('Nama klien, nama proyek, dan isi testimoni wajib diisi.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const res = await adminFetch('/api/admin/testimonials', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menyimpan testimoni.');
      }

      showToast(
        isEditing ? 'Testimoni klien berhasil diperbarui!' : 'Testimoni baru berhasil ditambahkan!'
      );
      setModalOpen(false);
      loadTestimonials();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan testimoni.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (t) => {
    try {
      const res = await adminFetch('/api/admin/testimonials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: t.id,
          is_published: !t.is_published,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mengubah status tampil.');
      }

      showToast(
        !t.is_published ? 'Testimoni kini ditampilkan di beranda.' : 'Testimoni disembunyikan.'
      );
      loadTestimonials();
    } catch (err) {
      alert(err.message || 'Gagal memperbarui status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/testimonials?id=${deleteId}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menghapus testimoni.');
      }

      showToast('Testimoni berhasil dihapus.');
      setDeleteId(null);
      loadTestimonials();
    } catch (err) {
      alert(err.message || 'Gagal menghapus testimoni.');
    } finally {
      setDeleting(false);
    }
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px', color: '#ffffff' }}>
            Manajemen Testimoni Klien
          </h2>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>
            Testimoni klien terverifikasi otomatis tampil di website. Anda dapat mengedit, menyembunyikan, atau menambah ulasan kapan saja.
          </p>
        </div>

        <button className="admin-btn-primary" onClick={openCreateModal}>
          + Tambah Testimoni
        </button>
      </div>

      {tablePending && (
        <div className="admin-alert admin-alert-danger" style={{ marginBottom: '20px' }}>
          <span>
            Tabel <code>testimonials</code> belum tersedia di Supabase. Jalankan file{' '}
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
            placeholder="Cari nama klien, perusahaan, proyek, atau isi ulasan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="admin-filter-select"
          value={publishFilter}
          onChange={(e) => setPublishFilter(e.target.value)}
        >
          <option value="all">Semua Status</option>
          <option value="published">Ditampilkan</option>
          <option value="hidden">Disembunyikan</option>
        </select>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Klien &amp; Proyek</th>
                <th>Rating &amp; Ulasan</th>
                <th>Sumber</th>
                <th>Visibilitas</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    Memuat data testimoni...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Belum ada testimoni yang tersimpan.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#ffffff' }}>{t.client_name}</div>
                      {t.company && (
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{t.company}</div>
                      )}
                      <div style={{ fontSize: '11.5px', color: '#34ce57', marginTop: '3px' }}>
                        {t.project_title}
                      </div>
                    </td>

                    <td style={{ maxWidth: '380px' }}>
                      <div style={{ color: '#fbbf24', fontSize: '14px', marginBottom: '4px' }}>
                        {'★'.repeat(t.rating)}
                        {'☆'.repeat(5 - t.rating)}
                      </div>
                      <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>
                        &ldquo;{t.comment}&rdquo;
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          t.order_id
                            ? 'admin-badge admin-badge-blue'
                            : 'admin-badge admin-badge-muted'
                        }
                      >
                        {t.order_id ? `Terverifikasi (Order #${t.order_id})` : 'Manual'}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          t.is_published
                            ? 'admin-badge admin-badge-green'
                            : 'admin-badge admin-badge-muted'
                        }
                      >
                        {t.is_published ? 'Ditampilkan' : 'Disembunyikan'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => handleTogglePublish(t)}
                        >
                          {t.is_published ? 'Sembunyikan' : 'Tampilkan'}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => openEditModal(t)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => setDeleteId(t.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {isEditing ? 'Edit Testimoni Klien' : 'Tambah Testimoni Baru'}
              </h3>
              <button className="admin-modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                {formError && <div className="admin-alert admin-alert-danger">{formError}</div>}

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Nama Klien *</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Perusahaan / Jabatan</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Nama Proyek / Layanan *</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={formData.project_title}
                      onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Rating (1–5)</label>
                    <select
                      className="admin-select"
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    >
                      <option value={5}>5 Bintang (★★★★★)</option>
                      <option value={4}>4 Bintang (★★★★☆)</option>
                      <option value={3}>3 Bintang (★★★☆☆)</option>
                      <option value={2}>2 Bintang (★★☆☆☆)</option>
                      <option value={1}>1 Bintang (★☆☆☆☆)</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Isi Ulasan Testimoni *</label>
                  <textarea
                    className="admin-textarea"
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    required
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#e2e8f0' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  />
                  Tampilkan di website publik (Ulasan Klien)
                </label>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="admin-btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Testimoni'}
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
              <h3 className="admin-modal-title">Hapus Testimoni?</h3>
              <button className="admin-modal-close" onClick={() => setDeleteId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '14px' }}>
                Testimoni ini akan dihapus permanen.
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
