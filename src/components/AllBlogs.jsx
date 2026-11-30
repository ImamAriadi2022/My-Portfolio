'use client';

import { useState } from 'react';
import Link from 'next/link';
import { blogData } from '../data/blogData';
import './AllBlogs.css';

const CATEGORY_ICON_MAP = {
  all: 'fa-th-large',
  web: 'fa-globe',
  react: 'fa-code',
  'next.js': 'fa-bolt',
  backend: 'fa-server',
  mobile: 'fa-mobile',
  css: 'fa-paint-brush',
  javascript: 'fa-code',
  tutorial: 'fa-graduation-cap',
  tutorials: 'fa-graduation-cap',
  ai: 'fa-cogs',
};

const getCategoryIcon = (categoryId) => {
  const key = String(categoryId || '').trim().toLowerCase();
  return CATEGORY_ICON_MAP[key] || 'fa-tag';
};

// Modal untuk detail blog
const BlogModal = ({ blog, isOpen, onClose }) => {
  if (!isOpen || !blog) return null;

  return (
    <div className="blog-modal-overlay-unique" onClick={onClose}>
      <div className="blog-modal-unique" onClick={(e) => e.stopPropagation()}>
        <button className="blog-modal-close-unique" onClick={onClose} title="Tutup">
          <i className="fa fa-times"></i>
        </button>
        
        <div className="blog-modal-content-unique">
          <div className="blog-modal-image-unique">
            <img src={blog.coverImage || blog.image} alt={blog.title} />
          </div>
          
          <div className="blog-modal-info-unique">
            <div className="blog-meta-unique">
              <span className="blog-category-unique">{blog.category}</span>
              <span className="blog-date-unique">{blog.date}</span>
              <span className="blog-read-time-unique">{blog.readTime}</span>
            </div>
            
            <h3>{blog.title}</h3>
            <p className="blog-description-unique">{blog.description}</p>
            
            <div className="blog-tags-unique">
              <h4>Topik / Tags</h4>
              <div className="tag-list-unique">
                {blog.tags.map((tag, index) => (
                  <span key={index} className="blog-tag-unique">{tag}</span>
                ))}
              </div>
            </div>
            
            <div className="blog-actions-unique">
              <a 
                href={blog.articleUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-blog-primary-unique"
              >
                <i className="fa fa-external-link"></i> Baca Artikel Lengkap
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Card komponen untuk setiap blog item
const BlogCard = ({ blog, onClick }) => {
  return (
    <div className="all-blogs-card-unique" onClick={() => onClick(blog)}>
      <div className="all-blogs-card-image-unique">
        <img src={blog.image} alt={blog.title} />
        {blog.featured && (
          <div className="blog-featured-badge-unique">
            <i className="fa fa-star"></i> Unggulan
          </div>
        )}
        <div className="all-blogs-card-overlay-unique">
          <div className="all-blogs-card-actions-unique">
            <div className="blog-category-badge-unique">
              <span>{blog.category}</span>
            </div>
            <button className="btn-blog-view-unique">
              <i className="fa fa-eye"></i> Baca Selengkapnya
            </button>
          </div>
        </div>
      </div>
      
      <div className="all-blogs-card-content-unique">
        <div className="all-blogs-meta-unique">
          <span className="all-blogs-date-unique">
            <i className="fa fa-calendar"></i> {blog.date}
          </span>
          <span className="all-blogs-read-time-unique">
            <i className="fa fa-clock-o"></i> {blog.readTime}
          </span>
        </div>
        <h3 className="all-blogs-title-text-unique">{blog.title}</h3>
        <p className="all-blogs-excerpt-unique">{blog.excerpt}</p>
        
        <div className="all-blogs-tags-unique">
          {blog.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="all-blogs-tag-unique">{tag}</span>
          ))}
          {blog.tags.length > 3 && (
            <span className="tag-more-unique">+{blog.tags.length - 3}</span>
          )}
        </div>
      </div>
    </div>
  );
};

// Filter buttons komponen
const BlogFilter = ({ categories, activeCategory, onFilterChange }) => {
  return (
    <div className="all-blogs-filter-unique">
      {categories.map((category) => (
        <button
          key={category.id}
          className={`all-blogs-filter-btn ${activeCategory === category.id ? 'active' : ''}`}
          onClick={() => onFilterChange(category.id)}
        >
          <i className={`fa ${category.icon}`}></i>
          <span>{category.name}</span>
        </button>
      ))}
    </div>
  );
};

// Main All Blogs component
const AllBlogs = ({ initialBlogs }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const blogsList = initialBlogs && initialBlogs.length > 0 ? initialBlogs : blogData;

  const uniqueCategoryNames = Array.from(
    new Set(blogsList.map((b) => b.category?.trim()).filter(Boolean))
  );
  const dynamicCategories = [
    { id: 'all', name: 'Semua Artikel', icon: 'fa-th-large' },
    ...uniqueCategoryNames.map((cat) => ({
      id: cat,
      name: cat,
      icon: getCategoryIcon(cat),
    })),
  ];

  // Filter blogs based on category (case-insensitive)
  const filteredBlogs = activeCategory === 'all'
    ? blogsList
    : blogsList.filter(
        (blog) => blog.category?.trim().toLowerCase() === activeCategory.toLowerCase()
      );

  const handleBlogClick = (blog) => {
    setSelectedBlog(blog);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBlog(null);
  };

  return (
    <div className="all-blogs-page-unique">
      {/* Header (Minimalist) */}
      <section className="all-blogs-header-unique">
        <div className="container">
          <div className="all-blogs-header-top-unique">
            <Link href="/" className="back-btn-blogs-unique">
              <i className="fa fa-arrow-left"></i> Kembali ke Beranda
            </Link>
          </div>
          <div className="all-blogs-title-unique">
            <h1>Semua Artikel Blog</h1>
            <p>Jelajahi kumpulan panduan teknis, tutorial pemrograman, dan wawasan seputar teknologi</p>
          </div>
        </div>
      </section>

      {/* Blog Content */}
      <section className="all-blogs-content-unique">
        <div className="container">
          <BlogFilter
            categories={dynamicCategories}
            activeCategory={activeCategory}
            onFilterChange={setActiveCategory}
          />
          
          {/* Stats */}
          <div className="blog-stats-unique">
            <div className="blog-stat-item-unique">
              <span className="blog-stat-number-unique">{filteredBlogs.length}</span>
              <span className="blog-stat-label-unique">
                {activeCategory === 'all' ? 'Total Artikel' : 'Artikel dalam Kategori'}
              </span>
            </div>
            <div className="blog-stat-item-unique">
              <span className="blog-stat-number-unique">
                {filteredBlogs.filter(b => b.featured).length}
              </span>
              <span className="blog-stat-label-unique">Artikel Unggulan</span>
            </div>
            <div className="blog-stat-item-unique">
              <span className="blog-stat-number-unique">
                {Math.round(filteredBlogs.reduce((sum, b) => sum + (parseInt(b.readTime, 10) || 0), 0) / (filteredBlogs.length || 1)) || 0}
              </span>
              <span className="blog-stat-label-unique">Rata-rata Waktu Baca (menit)</span>
            </div>
          </div>
          
          <div className="all-blogs-grid-unique">
            {filteredBlogs.map((blog) => (
              <BlogCard 
                key={blog.id}
                blog={blog}
                onClick={handleBlogClick}
              />
            ))}
          </div>
          
          {filteredBlogs.length === 0 && (
            <div className="all-blogs-empty-unique">
              <i className="fa fa-file-text-o"></i>
              <p>Tidak ada artikel yang ditemukan dalam kategori ini.</p>
            </div>
          )}
        </div>
      </section>
      
      <BlogModal 
        blog={selectedBlog}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default AllBlogs;
