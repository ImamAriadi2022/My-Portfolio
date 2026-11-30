import socialData from '../data/socialData.json';

export default function JsonLd() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://imamdev.my.id';

  const socialList = Array.isArray(socialData)
    ? socialData
    : socialData?.socialLinks || socialData?.socials || [];

  const sameAsLinks = socialList
    .filter(
      (item) =>
        item &&
        item.enabled !== false &&
        item.id?.toLowerCase() !== 'whatsapp' &&
        typeof item.url === 'string' &&
        item.url.startsWith('https://')
    )
    .map((item) => item.url);

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Imam Ariadi',
    alternateName: 'Imam',
    url: baseUrl,
    image: `${baseUrl}/assets/img/hero-section.png`,
    jobTitle: 'Fullstack Web & Mobile Software Engineer',
    worksFor: {
      '@type': 'Organization',
      name: 'Software Engineering — Open to Opportunities',
    },
    sameAs: sameAsLinks,
    knowsAbout: [
      'Next.js',
      'React',
      'React Native',
      'Node.js',
      'JavaScript',
      'TypeScript',
      'PostgreSQL',
      'Supabase',
      'Fullstack Development',
      'REST API',
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Imam Ariadi Portfolio',
    url: baseUrl,
    description:
      'Portofolio profesional dan tulisan teknis Imam Ariadi, Fullstack Web & Mobile Software Engineer dengan fokus pada ekosistem React, Next.js, Node.js, dan Supabase.',
    author: {
      '@type': 'Person',
      name: 'Imam Ariadi',
    },
    inLanguage: 'id-ID',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
    </>
  );
}
