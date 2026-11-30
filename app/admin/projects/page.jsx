'use client';

import { useState, useEffect } from 'react';
import MediaUploader from '../../../src/components/MediaUploader';
import { adminFetch } from '../../../lib/adminFetch';
import { formatProjectDate, getProjectDateValue, getProjectYear } from '../../../lib/projectDate';

const CATEGORIES = [
  { value: 'all', label: 'Semua Kategori' },
  { value: 'frontend-web', label: 'Frontend Web' },
  { value: 'frontend-mobile', label: 'Frontend Mobile' },
  { value: 'backend', label: 'Backend & API' },
  { value: 'ai', label: 'AI & Machine Learning' },
];

const PROJECT_STATUS_OPTIONS = [
  'Production',
  'Live Demo',
  'Open Source',
  'Prototype',
  'Internal / Case Study',
];

const INITIAL_FORM = {
  id: null,
  title: '',
  category: 'frontend-web',
  roleLabel: '',
  projectStatus: 'Production',
  type: 'project',
  projectDate: '',
  demoUrl: '',
  githubUrl: '',
  image: '',
  extraImages: '',
  description: '',
  highlight: '',
  technologies: '',
  goal: '',
  architecture: '',
  features: '',
  featured: false,
};

function serializeImagesToLines(images, coverImage) {
  if (!Array.isArray(images) || images.length === 0) return '';
  return images
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        const url = item.url || item.image || item.src || '';
        const caption = item.caption || item.title || '';
        return caption ? `${url} | ${caption}` : url;
      }
      return '';
    })
    .filter((line) => line && line.trim() && line.trim() !== coverImage)
    .join('\n');
}

function parseGalleryImages(extraImagesText, coverImage) {
  const list = [];
  if (coverImage?.trim()) {
    list.push({ url: coverImage.trim(), caption: 'Tampilan Utama' });
  }
  if (extraImagesText && extraImagesText.trim()) {
    const lines = extraImagesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    lines.forEach((line, idx) => {
      const [rawUrl, ...captionParts] = line.split('|');
      const url = rawUrl?.trim();
      const caption = captionParts.join('|').trim() || `Halaman ${idx + 2}`;
      if (url && url !== coverImage?.trim()) {
        list.push({ url, caption });
      }
    });
  }
  return list;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete State
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/projects');
      const json = await res.json();
      if (json.success) {
        setProjects(json.data || []);
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Filter projects
  const filteredProjects = projects.filter((p) => {
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const query = search.toLowerCase();
    const matchesSearch =
      !search ||
      p.title?.toLowerCase().includes(query) ||
      p.role_label?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query) ||
      (Array.isArray(p.technologies) &&
        p.technologies.some((t) => t.toLowerCase().includes(query)));
    return matchesCat && matchesSearch;
  });

  // Open Create Modal
  const openCreateModal = () => {
    setFormData({
      ...INITIAL_FORM,
      projectDate: new Date().toISOString().slice(0, 10),
    });
    setIsEditing(false);
    setFormError('');
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (p) => {
    const demoVal = p.demo_url || p.demoUrl || '';
    const hasDemo = Boolean(demoVal && demoVal !== '#');
    setFormData({
      id: p.id,
      title: p.title || '',
      category: p.category || 'frontend-web',
      roleLabel: p.role_label || p.roleLabel || '',
      projectStatus:
        p.project_status ||
        p.projectStatus ||
        (hasDemo ? 'Production' : 'Internal / Case Study'),
      type: p.type || (hasDemo ? 'demo' : 'project'),
      projectDate:
        p.project_date ||
        p.projectDate ||
        (p.created_at ? String(p.created_at).slice(0, 10) : ''),
      demoUrl: hasDemo ? demoVal : '',
      githubUrl: p.github_url || p.githubUrl || '',
      image: p.image || '',
      extraImages: serializeImagesToLines(p.images, p.image),
      description: p.description || '',
      highlight: p.highlight || '',
      technologies: Array.isArray(p.technologies) ? p.technologies.join(', ') : '',
      goal: p.goal || '',
      architecture: p.architecture || '',
      features: Array.isArray(p.features) ? p.features.join('\n') : '',
      featured: Boolean(p.featured),
    });
    setIsEditing(true);
    setFormError('');
    setModalOpen(true);
  };

  const parsedTechTags = formData.technologies
    ? formData.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  // Submit Save/Update
  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category || !formData.image.trim()) {
      setFormError('Judul proyek, kategori, dan thumbnail/mockup visual wajib diisi.');
      return;
    }

    setFormSaving(true);
    setFormError('');

    const hasLiveUrl = Boolean(formData.demoUrl && formData.demoUrl.trim());
    const payload = {
      id: formData.id,
      title: formData.title.trim(),
      category: formData.category,
      roleLabel: formData.roleLabel.trim(),
      projectStatus: formData.projectStatus,
      type: hasLiveUrl ? 'demo' : formData.type,
      projectDate: formData.projectDate,
      demoUrl: formData.demoUrl.trim(),
      githubUrl: formData.githubUrl.trim(),
      image: formData.image.trim(),
      images: parseGalleryImages(formData.extraImages, formData.image),
      description: formData.description.trim(),
      highlight: formData.highlight.trim(),
      technologies: parsedTechTags,
      goal: formData.goal.trim(),
      architecture: formData.architecture.trim(),
      features: formData.features
        ? formData.features
            .split('\n')
            .map((f) => f.trim())
            .filter(Boolean)
        : [],
      featured: Boolean(formData.featured),
    };

    try {
      const endpoint = '/api/admin/projects';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await adminFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Gagal menyimpan data.');

      showToast(
        json.notice
          ? json.notice
          : isEditing
            ? 'Proyek berhasil diperbarui!'
            : 'Proyek baru berhasil ditambahkan!'
      );
      setModalOpen(false);
      loadProjects();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan proyek.');
    } finally {
      setFormSaving(false);
    }
  };

  // Delete Project
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/projects?id=${deleteId}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Gagal menghapus proyek.');

      showToast('Proyek berhasil dihapus.');
      setDeleteId(null);
      loadProjects();
    } catch (err) {
      alert(err.message || 'Gagal menghapus proyek.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Toast Notification */}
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
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            maxWidth: '420px',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{toast}</span>
        </div>
      )}

      {/* Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px', color: '#ffffff' }}>
            Manajemen Portofolio Proyek
          </h2>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>
            Kelola mockup visual, kategori/peran, highlight impact, status production, dan link live demo.
          </p>
        </div>

        <button className="admin-btn-primary" onClick={openCreateModal}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tambah Proyek Baru
        </button>
      </div>

      {/* Toolbar (Search & Filter) */}
      <div className="admin-toolbar">
        <div className="admin-search-wrapper">
          <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="admin-search-input"
            placeholder="Cari berdasarkan judul, peran, atau teknologi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="admin-filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Projects Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mockup &amp; Proyek</th>
                <th>Kategori / Peran</th>
                <th>Tech Stack</th>
                <th>Status &amp; Tahun</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                    Memuat data proyek dari Supabase...
                  </td>
                </tr>
              ) : filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    Tidak ada proyek yang cocok dengan pencarian / filter.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p) => {
                  const yearStr = getProjectYear(p);
                  const statusStr =
                    p.project_status ||
                    p.projectStatus ||
                    (p.demo_url && p.demo_url !== '#' ? 'Production' : 'Case Study');
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <img
                            src={p.image}
                            alt={p.title}
                            style={{
                              width: '56px',
                              height: '40px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid rgba(255,255,255,0.08)',
                            }}
                            onError={(e) => {
                              e.target.src = '/assets/img/b1.jpg';
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>
                              {p.title}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>
                              ID #{p.id}
                              {formatProjectDate(getProjectDateValue(p))
                                ? ` • ${formatProjectDate(getProjectDateValue(p))}`
                                : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#e2e8f0' }}>
                          {p.role_label || p.category}
                        </div>
                        <span className="admin-badge admin-badge-muted" style={{ marginTop: '4px' }}>
                          {p.category}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '220px' }}>
                          {Array.isArray(p.technologies) &&
                            p.technologies.slice(0, 4).map((t, idx) => (
                              <span key={idx} className="admin-tag-chip" style={{ fontSize: '10px' }}>
                                {t}
                              </span>
                            ))}
                          {Array.isArray(p.technologies) && p.technologies.length > 4 && (
                            <span style={{ fontSize: '10px', color: '#64748b' }}>
                              +{p.technologies.length - 4}
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="admin-badge admin-badge-blue">
                            {statusStr}
                            {yearStr ? ` • ${yearStr}` : ''}
                          </span>
                          {p.featured && (
                            <span className="admin-badge admin-badge-green">★ Unggulan</span>
                          )}
                        </div>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div className="admin-action-group" style={{ justifyContent: 'flex-end' }}>
                          {p.demo_url && p.demo_url !== '#' && (
                            <a
                              href={p.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="admin-action-btn"
                              title="Buka Versi Production / Live Demo"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </a>
                          )}

                          <button
                            className="admin-action-btn"
                            onClick={() => openEditModal(p)}
                            title="Edit Proyek"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>

                          <button
                            className="admin-action-btn admin-action-btn-danger"
                            onClick={() => setDeleteId(p.id)}
                            title="Hapus Proyek"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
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

      {/* Modal Form (Create / Edit) */}
      {modalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: '680px' }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {isEditing ? `Edit Proyek #${formData.id}` : 'Tambah Proyek Baru'}
              </h3>
              <button
                className="admin-modal-close"
                onClick={() => setModalOpen(false)}
                disabled={formSaving}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                {formError && (
                  <div className="admin-alert admin-alert-danger">
                    <span>{formError}</span>
                  </div>
                )}

                {/* 1. Judul Proyek & Kategori / Peran */}
                <div className="admin-form-group">
                  <label className="admin-label">Judul Proyek / Nama Website *</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Contoh: Aesthetic Pondok Indah / TeraLab E-Learning"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Kategori Filter *</label>
                    <select
                      className="admin-select"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="frontend-web">Frontend Web</option>
                      <option value="frontend-mobile">Frontend Mobile</option>
                      <option value="backend">Backend &amp; API</option>
                      <option value="ai">AI &amp; Machine Learning</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Label Kategori / Peran Spesifik</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Misal: E-Commerce & Payment Integration / SaaS Platform"
                      value={formData.roleLabel}
                      onChange={(e) => setFormData({ ...formData, roleLabel: e.target.value })}
                    />
                  </div>
                </div>

                {/* 2. Status Proyek / Tahun & Link Demo Production */}
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Status Proyek</label>
                    <select
                      className="admin-select"
                      value={formData.projectStatus}
                      onChange={(e) => setFormData({ ...formData, projectStatus: e.target.value })}
                    >
                      {PROJECT_STATUS_OPTIONS.map((statusOpt) => (
                        <option key={statusOpt} value={statusOpt}>
                          {statusOpt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Tanggal / Tahun Proyek</label>
                    <input
                      type="date"
                      className="admin-input"
                      value={formData.projectDate}
                      onChange={(e) => setFormData({ ...formData, projectDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">
                      Link Live Demo / Production URL (Jika Versi Production Aktif)
                    </label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="https://nama-website.com (kosongkan jika belum rilis publik)"
                      value={formData.demoUrl}
                      onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Link Source Code / GitHub (Opsional)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="https://github.com/username/repo"
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    />
                  </div>
                </div>

                {/* 3. Thumbnail / Mockup Visual */}
                <div className="admin-form-group">
                  <label className="admin-label">Thumbnail / Mockup Visual Utama *</label>
                  <small style={{ display: 'block', color: '#94a3b8', fontSize: '11.5px', marginBottom: '8px' }}>
                    Gunakan screenshot tampilan utama (hero section) yang bersih atau device mockup (laptop/HP) — hindari hanya mengunggah logo proyek.
                  </small>
                  <MediaUploader
                    label="Unggah Screenshot Hero / Device Mockup (Vercel Blob / WebP / PNG / JPG)"
                    defaultUrl={formData.image}
                    onUploadSuccess={(url) => setFormData({ ...formData, image: url })}
                  />
                  <div style={{ marginTop: '8px' }}>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Atau masukkan URL / path gambar mockup langsung (cth: /img/teralab.png)"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    />
                  </div>
                </div>

                {/* 4. Deskripsi Singkat & Impact / Highlight */}
                <div className="admin-form-group">
                  <label className="admin-label">Deskripsi Singkat (1–2 Kalimat)</label>
                  <textarea
                    className="admin-textarea"
                    rows="2"
                    placeholder="Contoh: Platform booking dan transaksi klinik kecantikan dengan integrasi payment gateway otomatis."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Impact / Highlight Fitur Utama (1 Baris)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Contoh: Integrasi multi-channel QRIS & Virtual Account / Kecepatan muat meningkat 40%"
                    value={formData.highlight}
                    onChange={(e) => setFormData({ ...formData, highlight: e.target.value })}
                  />
                </div>

                {/* 5. Tech Stack (Maksimal 4-5 Tag) */}
                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="admin-label">Tech Stack Utama (Pisahkan dengan koma)</label>
                    <span
                      style={{
                        fontSize: '11px',
                        color: parsedTechTags.length > 5 ? '#fbbf24' : '#94a3b8',
                        marginBottom: '6px',
                      }}
                    >
                      {parsedTechTags.length} tag (ideal 4–5 tag utama di kartu)
                    </span>
                  </div>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Contoh: Next.js, Tailwind CSS, PostgreSQL, DOKU API"
                    value={formData.technologies}
                    onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  />
                </div>

                {/* 6. Detail Case Study untuk Modal */}
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Tujuan / Masalah yang Diselesaikan (Case Study)</label>
                    <textarea
                      className="admin-textarea"
                      rows="2"
                      placeholder="Tujuan bisnis atau masalah utama pengguna..."
                      value={formData.goal}
                      onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Arsitektur &amp; Alur Teknis (Case Study)</label>
                    <textarea
                      className="admin-textarea"
                      rows="2"
                      placeholder="Arsitektur sistem, state, database, atau integrasi..."
                      value={formData.architecture}
                      onChange={(e) => setFormData({ ...formData, architecture: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Fitur-Fitur Rinci (Satu baris per fitur)</label>
                  <textarea
                    className="admin-textarea"
                    rows="3"
                    placeholder={'Integrasi pembayaran QRIS & Virtual Account otomatis\nDashboard analitik real-time\nManajemen jadwal & notifikasi WhatsApp'}
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">
                    Screenshot Galeri Tambahan untuk Case Study (Opsional, 1 baris 1 URL | Caption)
                  </label>
                  <textarea
                    className="admin-textarea"
                    rows="2"
                    placeholder={'/img/dashboard.png | Halaman Dashboard Transaksi\n/img/checkout.png | Alur Pembayaran QRIS'}
                    value={formData.extraImages}
                    onChange={(e) => setFormData({ ...formData, extraImages: e.target.value })}
                  />
                </div>

                <div className="admin-form-group" style={{ marginTop: '12px' }}>
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      className="admin-checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    />
                    <span>Tampilkan sebagai Proyek Unggulan di Beranda (Featured)</span>
                  </label>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={formSaving}
                >
                  Batal
                </button>
                <button type="submit" className="admin-btn-primary" disabled={formSaving}>
                  {formSaving ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Tambah Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: '440px' }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title" style={{ color: '#f87171' }}>
                Hapus Proyek #{deleteId}
              </h3>
              <button className="admin-modal-close" onClick={() => setDeleteId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: '#cbd5e1', margin: 0, fontSize: '14px' }}>
                Apakah Anda yakin ingin menghapus proyek ini? Tindakan ini tidak dapat dibatalkan.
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
                className="admin-btn-primary"
                style={{ background: '#dc2626', borderColor: '#dc2626' }}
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
