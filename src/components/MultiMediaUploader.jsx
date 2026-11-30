'use client';

import { useState, useRef } from 'react';
import { uploadMedia } from '../../lib/blob';
import './MediaUploader.css';

export default function MultiMediaUploader({
  images = [],
  onChange,
  accept = 'image/*',
  label = 'Unggah Mockup & Galeri Proyek (Bisa Pilih Banyak Gambar Sekaligus)',
}) {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingStatus, setUploadingStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const fileInputRef = useRef(null);

  const formatBytes = (bytes) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.size > 0);
    if (files.length === 0) return;

    setErrorMessage('');
    setIsUploading(true);

    let nextList = Array.isArray(images) ? [...images] : [];
    const errors = [];

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setUploadingStatus(`Mengunggah ${i + 1} dari ${files.length} gambar...`);

        if (file.size > 4.5 * 1024 * 1024) {
          errors.push(`${file.name} (${formatBytes(file.size)}) melebihi batas 4.5 MB.`);
          continue;
        }

        try {
          const result = await uploadMedia(file);
          if (result?.url) {
            const isFirst = nextList.length === 0;
            nextList = [
              ...nextList,
              {
                url: result.url,
                caption: isFirst ? 'Tampilan Utama' : '',
              },
            ];
            if (onChange) onChange([...nextList]);
          }
        } catch (err) {
          errors.push(`${file.name}: ${err.message || 'Gagal mengunggah.'}`);
        }
      }

      if (errors.length > 0) {
        setErrorMessage(errors.join(' '));
      }
    } finally {
      setIsUploading(false);
      setUploadingStatus('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    setErrorMessage('');

    const current = Array.isArray(images) ? images : [];
    if (current.some((item) => item.url === trimmed)) {
      setErrorMessage('URL gambar tersebut sudah ada di galeri.');
      return;
    }

    const next = [
      ...current,
      {
        url: trimmed,
        caption: current.length === 0 ? 'Tampilan Utama' : '',
      },
    ];
    if (onChange) onChange(next);
    setManualUrl('');
  };

  const handleCaptionChange = (index, caption) => {
    const next = images.map((item, idx) =>
      idx === index ? { ...item, caption } : item
    );
    if (onChange) onChange(next);
  };

  const handleSetCover = (index) => {
    if (index <= 0 || index >= images.length) return;
    const selected = images[index];
    const remaining = images.filter((_, idx) => idx !== index);
    if (onChange) onChange([selected, ...remaining]);
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    if (onChange) onChange(next);
  };

  const handleRemove = (index) => {
    const next = images.filter((_, idx) => idx !== index);
    if (onChange) onChange(next);
  };

  const hasImages = Array.isArray(images) && images.length > 0;

  return (
    <div className="multi-media-wrapper-unique">
      <div className={`media-uploader-container ${hasImages ? 'multi-media-compact-unique' : ''} ${dragActive ? 'drag-active' : ''}`}>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple
          onChange={handleChange}
          className="media-uploader-input"
        />

        <div
          className="media-uploader-zone"
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="media-uploader-icon">
            <i className={`fa ${isUploading ? 'fa-spinner fa-spin' : 'fa-cloud-upload'}`}></i>
          </div>
          <h4 className="media-uploader-title">
            {isUploading ? uploadingStatus || 'Mengunggah Gambar...' : hasImages ? 'Tambah Gambar Mockup / Galeri Lainnya' : label}
          </h4>
          <p className="media-uploader-hint">
            Tarik &amp; lepas atau klik untuk memilih 1 atau banyak gambar sekaligus (Maks 4.5MB/file, JPG, PNG, WebP)
          </p>
        </div>
      </div>

      {/* Tambah URL / Path Manual */}
      <div className="multi-media-url-row-unique">
        <input
          type="text"
          className="admin-input"
          placeholder="Atau tempel URL / path gambar manual (cth: /img/teralab.png) lalu klik Tambah"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddManualUrl();
            }
          }}
        />
        <button
          type="button"
          className="multi-media-add-url-btn-unique"
          onClick={handleAddManualUrl}
          disabled={!manualUrl.trim()}
        >
          + Tambah URL
        </button>
      </div>

      {errorMessage && (
        <div className="media-uploader-error">
          <i className="fa fa-exclamation-circle"></i> {errorMessage}
        </div>
      )}

      {/* Daftar Galeri Mockup */}
      {hasImages && (
        <div className="multi-media-gallery-list-unique">
          <div className="multi-media-gallery-header-unique">
            <span>{images.length} gambar terpasang</span>
            <span>Gambar #1 otomatis jadi cover kartu; semua gambar tampil di galeri detail</span>
          </div>

          {images.map((item, idx) => (
            <div
              key={`${item.url}-${idx}`}
              className={`multi-media-item-unique ${idx === 0 ? 'is-cover' : ''}`}
            >
              <img
                src={item.url}
                alt={item.caption || `Mockup ${idx + 1}`}
                className="multi-media-thumb-unique"
              />

              <div className="multi-media-item-body-unique">
                <div className="multi-media-item-top-unique">
                  <span className={`multi-media-badge-unique ${idx === 0 ? 'cover' : ''}`}>
                    {idx === 0 ? '★ Mockup Utama (Cover)' : `Galeri #${idx + 1}`}
                  </span>
                  <span className="multi-media-url-preview-unique" title={item.url}>
                    {item.url}
                  </span>
                </div>

                <input
                  type="text"
                  className="multi-media-caption-input-unique"
                  placeholder={
                    idx === 0
                      ? 'Keterangan tampilan utama (cth: Halaman Beranda & Hero Section)'
                      : `Keterangan slide #${idx + 1} (cth: Dashboard / Halaman Checkout)`
                  }
                  value={item.caption || ''}
                  onChange={(e) => handleCaptionChange(idx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                  }}
                />
              </div>

              <div className="multi-media-item-actions-unique">
                {idx > 0 && (
                  <button
                    type="button"
                    className="multi-media-action-btn-unique primary"
                    onClick={() => handleSetCover(idx)}
                    title="Jadikan sebagai Mockup Utama (Cover)"
                  >
                    Jadikan Utama
                  </button>
                )}

                <div className="multi-media-order-btns-unique">
                  <button
                    type="button"
                    className="multi-media-icon-btn-unique"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    title="Geser ke atas"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="multi-media-icon-btn-unique"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === images.length - 1}
                    title="Geser ke bawah"
                  >
                    ↓
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="multi-media-icon-btn-unique"
                    title="Buka gambar di tab baru"
                  >
                    ↗
                  </a>
                  <button
                    type="button"
                    className="multi-media-icon-btn-unique danger"
                    onClick={() => handleRemove(idx)}
                    title="Hapus dari galeri"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
