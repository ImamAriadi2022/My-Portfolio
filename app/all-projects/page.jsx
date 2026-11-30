import { createServerClient } from '../../lib/supabase/server';
import { sortProjectsByNewest } from '../../lib/projectDate';
import AllProjects from '../../src/components/AllProjects';
import { allPortfolioData } from '../../src/data/portfolioData';

export const metadata = {
  title: 'Semua Proyek Portofolio',
  description:
    'Jelajahi galeri lengkap karya proyek pengembangan web, aplikasi mobile, dan backend yang dibangun oleh Imam Ariadi.',
  alternates: {
    canonical: '/all-projects',
  },
  openGraph: {
    title: 'Semua Proyek Portofolio | Imam Ariadi',
    description:
      'Katalog lengkap proyek aplikasi web modern, mobile app cross-platform, dan API backend oleh Imam Ariadi.',
    url: '/all-projects',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Semua Proyek Portofolio | Imam Ariadi',
    description:
      'Katalog lengkap proyek aplikasi web modern, mobile app cross-platform, dan API backend oleh Imam Ariadi.',
  },
};

export const revalidate = 60;

export default async function AllProjectsPage() {
  let allProjects = sortProjectsByNewest(allPortfolioData);

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      allProjects = sortProjectsByNewest(
        data.map((p) => {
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
    }
  } catch (error) {
    console.warn('Supabase fetch notice on AllProjectsPage (using fallback data):', error?.message || error);
  }

  return <AllProjects initialProjects={allProjects} />;
}
