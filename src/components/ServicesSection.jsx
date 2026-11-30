'use client';

import { useAudienceMode } from '../hooks/useAudienceMode';

const HRD_CAPABILITIES = [
  {
    id: 'hrd-backend',
    icon: '/assets/img/service/icon-responsive.svg',
    title: 'Arsitektur Backend & API',
    description:
      'Merancang REST API, autentikasi JWT/RLS, optimasi query database relasional (PostgreSQL/MySQL), dan integrasi layanan cloud yang skalabel.',
  },
  {
    id: 'hrd-frontend',
    icon: '/assets/img/service/icon-email.svg',
    title: 'Frontend Web & Mobile UI',
    description:
      'Membangun antarmuka responsif dan terstruktur dengan Next.js, React, dan React Native dengan fokus pada performa, aksesibilitas, dan clean state.',
  },
  {
    id: 'hrd-fullstack',
    icon: '/assets/img/service/icon-lock.svg',
    title: 'Fullstack System Delivery',
    description:
      'Menghantarkan produk end-to-end mulai dari perancangan skema data, implementasi UI/API, keamanan endpoint, hingga deployment produksi di Vercel/VPS.',
  },
];

const CLIENT_SERVICES = [
  {
    id: 'client-web',
    icon: '/assets/img/service/icon-responsive.svg',
    title: 'Website & Company Profile',
    description:
      'Pembuatan landing page modern, profil perusahaan, dan website UMKM yang cepat, mobile-friendly, ramah SEO, dan terintegrasi langsung ke WhatsApp.',
  },
  {
    id: 'client-app',
    icon: '/assets/img/service/icon-email.svg',
    title: 'Aplikasi Web & Mobile Custom',
    description:
      'Pengembangan sistem informasi, dashboard admin, toko online, hingga aplikasi mobile Android/iOS yang disesuaikan dengan alur bisnis Anda.',
  },
  {
    id: 'client-support',
    icon: '/assets/img/service/icon-lock.svg',
    title: 'Mentoring, Skripsi & Support IT',
    description:
      'Layanan bimbingan privat coding & tugas akhir IT, setup domain/VPS/SSL, serta perbaikan bug dan optimasi performa website yang sudah berjalan.',
  },
];

const ServicesSection = () => {
  const { isClientMode } = useAudienceMode();
  const items = isClientMode ? CLIENT_SERVICES : HRD_CAPABILITIES;

  return (
    <section id="services" className="dark_bg services section-padding">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="section-header text-center">
              <h2 className="section-title wow flipInX" data-wow-delay="0.4s">
                {isClientMode ? (
                  <>
                    Layanan <span>Jasa</span>
                  </>
                ) : (
                  <>
                    Keahlian <span>Teknis</span>
                  </>
                )}
              </h2>
              <div className="shape wow fadeInDown" data-wow-delay="0.3s"></div>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="row services-grid">
          {items.map((item, index) => (
            <div key={item.id} className="col-lg-4 col-md-6 col-xs-12">
              <div
                className="services-item wow fadeInUp"
                data-wow-delay={`${0.8 + index * 0.2}s`}
                data-aos="fade-up"
                data-aos-delay={index * 200}
              >
                <div className="icon">
                  <img src={item.icon} alt={item.title} />
                </div>
                <div className="services-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
