'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAudienceMode } from '../hooks/useAudienceMode';
import pricingJson from '../data/pricingData.json';
import socialData from '../data/socialData.json';
import './PricingSection.css';

const getWhatsAppNumber = () => {
  const socialList = Array.isArray(socialData)
    ? socialData
    : socialData?.socialLinks || socialData?.socials || [];
  const whatsappItem = socialList.find(
    (item) =>
      (item?.id?.toLowerCase() === 'whatsapp' ||
        item?.name?.toLowerCase() === 'whatsapp' ||
        (item?.url && item.url.includes('wa.me'))) &&
      item.enabled !== false
  );

  if (whatsappItem?.number) {
    return whatsappItem.number.replace(/[^0-9]/g, '');
  }
  if (whatsappItem?.url && whatsappItem.url.includes('wa.me/')) {
    const parsed = whatsappItem.url
      .split('wa.me/')[1]
      ?.split('?')[0]
      ?.replace(/[^0-9]/g, '');
    if (parsed) return parsed;
  }
  return '6285788322061';
};

const PricingSection = ({ initialPackages }) => {
  const { isClientMode } = useAudienceMode();
  const [activeCategory, setActiveCategory] = useState('all');

  if (!isClientMode) return null;

  const packages =
    initialPackages && initialPackages.length > 0
      ? initialPackages
      : pricingJson.packages || [];

  const baseCategories = pricingJson.categories || [
    { id: 'all', name: 'Semua Layanan', icon: 'fa-th-large' },
  ];
  const knownIds = new Set(baseCategories.map((c) => c.id));
  const extraCategories = Array.from(
    new Set(packages.map((p) => p.category).filter((c) => c && !knownIds.has(c)))
  ).map((cat) => ({
    id: cat,
    name: cat,
    icon: 'fa-tag',
  }));
  const categories = [...baseCategories, ...extraCategories];

  const filteredPackages =
    activeCategory === 'all'
      ? packages
      : packages.filter((pkg) => pkg.category === activeCategory);

  const waNumber = getWhatsAppNumber();

  return (
    <section id="pricing" className="dark_bg pricing-section-unique section-padding">
      <div className="container">
        <div className="section-header text-center">
          {pricingJson.pageHeader?.badge && (
            <span className="pricing-top-badge-unique">
              <i className="fa fa-check-circle"></i> {pricingJson.pageHeader.badge}
            </span>
          )}
          <h2 className="section-title">
            Paket Layanan &amp; <span>Harga</span>
          </h2>
          <div className="shape"></div>
          <p className="section-subtitle" style={{ maxWidth: '720px', margin: '15px auto 0', color: '#cccccc' }}>
            {pricingJson.pageHeader?.subtitle}
          </p>
        </div>

        {/* Category Filter */}
        <div className="pricing-filter-unique">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`pricing-filter-btn-unique ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <i className={`fa ${category.icon}`}></i>
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* Pricing Cards Grid */}
        <div className="pricing-grid-unique">
          {filteredPackages.map((pkg) => {
            const categoryLabel =
              categories.find((c) => c.id === pkg.category)?.name || pkg.category;
            const waText =
              pkg.whatsappMessage ||
              `Halo Mas Imam, saya tertarik dengan paket ${pkg.name}. Bisa minta detail estimasinya?`;
            const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;

            return (
              <div
                key={pkg.id}
                className={`pricing-card-unique ${pkg.isPopular ? 'popular' : ''}`}
              >
                {(pkg.badge || pkg.isPopular) && (
                  <div className="pricing-card-badge-unique">
                    <i className={`fa ${pkg.isPopular ? 'fa-star' : 'fa-bookmark'}`}></i>
                    <span>{pkg.badge || 'Paling Populer'}</span>
                  </div>
                )}

                <div className="pricing-card-header-unique">
                  <span className="pricing-category-label-unique">{categoryLabel}</span>
                  <h3 className="pricing-card-title-unique">{pkg.name}</h3>
                  <div className="pricing-price-row-unique">
                    <span className="pricing-price-value-unique">{pkg.price}</span>
                    {pkg.pricePeriod && (
                      <span className="pricing-price-period-unique">{pkg.pricePeriod}</span>
                    )}
                  </div>
                  {pkg.timeline && (
                    <div className="pricing-timeline-pill-unique">
                      <i className="fa fa-clock-o"></i> Estimasi: {pkg.timeline}
                    </div>
                  )}
                </div>

                {pkg.description && (
                  <p className="pricing-card-desc-unique">{pkg.description}</p>
                )}

                {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                  <ul className="pricing-features-list-unique">
                    {pkg.features.map((feature, idx) => (
                      <li key={idx}>
                        <i className="fa fa-check"></i>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {Array.isArray(pkg.technologies) && pkg.technologies.length > 0 && (
                  <div className="pricing-tech-tags-unique">
                    {pkg.technologies.map((tech, idx) => (
                      <span key={idx} className="pricing-tech-tag-unique">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pricing-card-footer-unique">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pricing-wa-btn-unique"
                  >
                    <i className="fa fa-whatsapp"></i>
                    <span>Diskusi &amp; Deal WA</span>
                  </a>
                  <Link
                    href={`/order?package=${encodeURIComponent(pkg.id)}`}
                    className="pricing-cta-btn-unique"
                  >
                    <i className="fa fa-shopping-bag"></i>
                    <span>Pesan Proyek</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
