import { createServerClient } from '../lib/supabase/server';
import { sortProjectsByNewest } from '../lib/projectDate';
import HomePageClient from '../src/components/HomePageClient';
import { portfolioData, allPortfolioData } from '../src/data/portfolioData';
import { blogData } from '../src/data/blogData';
import { clientTestimonials } from '../src/data/projectData';
import pricingJson from '../src/data/pricingData.json';

export const revalidate = 60; // ISR: revalidate cache every 60 seconds

export default async function HomePage() {
  let projects = sortProjectsByNewest(portfolioData);
  let allProjects = sortProjectsByNewest(allPortfolioData);
  let blogs = blogData;
  let pricingPackages = pricingJson.packages || [];
  let testimonials = clientTestimonials;

  try {
    const supabase = createServerClient();
    const [projectsRes, blogsRes, pricingRes, testimonialsRes] = await Promise.allSettled([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('blogs').select('*').order('created_at', { ascending: false }),
      supabase.from('pricing_packages').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('testimonials')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false }),
    ]);

    if (projectsRes.status === 'fulfilled' && projectsRes.value?.data && projectsRes.value.data.length > 0) {
      allProjects = sortProjectsByNewest(
        projectsRes.value.data.map((p) => {
          const resolvedDemoUrl = p.demo_url || p.demoUrl || '#';
          const hasLive = Boolean(resolvedDemoUrl && resolvedDemoUrl !== '#');
          return {
            id: p.id,
            category: p.category,
            roleLabel: p.role_label || p.roleLabel || '',
            title: p.title,
            description: p.description,
            highlight: p.highlight || '',
            goal: p.goal,
            architecture: p.architecture,
            features: Array.isArray(p.features) ? p.features : (typeof p.features === 'string' ? JSON.parse(p.features) : []),
            image: p.image,
            images: Array.isArray(p.images) ? p.images : (typeof p.images === 'string' ? JSON.parse(p.images) : (p.image ? [p.image] : [])),
            technologies: Array.isArray(p.technologies) ? p.technologies : (typeof p.technologies === 'string' ? JSON.parse(p.technologies) : []),
            type: p.type || (hasLive ? 'demo' : 'project'),
            projectStatus: p.project_status || p.projectStatus || (hasLive ? 'Production' : 'Case Study'),
            demoUrl: resolvedDemoUrl,
            githubUrl: p.github_url || p.githubUrl || '',
            details: p.details || '',
            projectDate: p.project_date || p.projectDate || (p.created_at ? String(p.created_at).slice(0, 10) : ''),
            createdAt: p.created_at || '',
            featured: Boolean(p.featured)
          };
        })
      );

      // Top featured projects for homepage (already sorted newest-first)
      const featured = allProjects.filter((p) => p.featured);
      projects = sortProjectsByNewest(featured.length > 0 ? featured.slice(0, 3) : allProjects.slice(0, 3));
    }

    if (blogsRes.status === 'fulfilled' && blogsRes.value?.data && blogsRes.value.data.length > 0) {
      blogs = blogsRes.value.data.map((b) => ({
        id: b.id,
        title: b.title,
        excerpt: b.excerpt,
        content: b.content || '',
        description: b.description || b.content || b.excerpt || '',
        image: b.image,
        coverImage: b.cover_image || b.coverImage || b.image,
        date: b.date,
        category: b.category,
        readTime: b.read_time || b.readTime || '5 menit baca',
        author: b.author || 'Imam Ariadi',
        tags: Array.isArray(b.tags) ? b.tags : (typeof b.tags === 'string' ? JSON.parse(b.tags) : []),
        articleUrl: b.article_url || b.articleUrl || '#',
        slug: b.slug,
        featured: Boolean(b.featured)
      }));
    }

    if (pricingRes.status === 'fulfilled' && pricingRes.value?.data && pricingRes.value.data.length > 0) {
      pricingPackages = pricingRes.value.data.map((pkg) => ({
        id: pkg.id,
        category: pkg.category,
        name: pkg.name,
        badge: pkg.badge || '',
        isPopular: Boolean(pkg.is_popular ?? pkg.isPopular),
        price: pkg.price,
        pricePeriod: pkg.price_period || pkg.pricePeriod || 'mulai dari / proyek',
        description: pkg.description || '',
        timeline: pkg.timeline || '',
        features: Array.isArray(pkg.features)
          ? pkg.features
          : typeof pkg.features === 'string'
            ? JSON.parse(pkg.features)
            : [],
        technologies: Array.isArray(pkg.technologies)
          ? pkg.technologies
          : typeof pkg.technologies === 'string'
            ? JSON.parse(pkg.technologies)
            : [],
        whatsappMessage:
          pkg.whatsapp_message ||
          pkg.whatsappMessage ||
          `Halo Mas Imam, saya tertarik dengan paket ${pkg.name}.`,
        sortOrder: Number(pkg.sort_order ?? pkg.sortOrder ?? 0),
      }));
    }

    if (
      testimonialsRes.status === 'fulfilled' &&
      testimonialsRes.value?.data &&
      testimonialsRes.value.data.length > 0
    ) {
      testimonials = testimonialsRes.value.data.map((t) => ({
        id: t.id,
        name: t.client_name,
        company: t.company || 'Klien Proyek',
        project: t.project_title,
        rating: Number(t.rating || 5),
        comment: t.comment,
      }));
    }
  } catch (error) {
    console.warn('Supabase fetch notice on HomePage (using fallback data):', error?.message || error);
  }

  return (
    <HomePageClient
      initialProjects={projects}
      initialAllProjects={allProjects}
      initialBlogs={blogs}
      initialPricingPackages={pricingPackages}
      initialTestimonials={testimonials}
    />
  );
}
