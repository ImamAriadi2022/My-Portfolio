import { createServerClient } from '../../../../lib/supabase/server';
import { requireAdminAuth } from '../../../../lib/supabase/adminAuth';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();

    const [projectsRes, blogsRes, pricingRes, leadsRes, ordersRes, testimonialsRes] =
      await Promise.allSettled([
        supabase.from('projects').select('id, featured, category', { count: 'exact' }),
        supabase.from('blogs').select('id, featured, category', { count: 'exact' }),
        supabase.from('pricing_packages').select('id, is_popular, category', { count: 'exact' }),
        supabase.from('leads').select('id, status', { count: 'exact' }),
        supabase.from('orders').select('id, status', { count: 'exact' }),
        supabase.from('testimonials').select('id, is_published', { count: 'exact' }),
      ]);

    const projectsData =
      projectsRes.status === 'fulfilled' && !projectsRes.value.error ? projectsRes.value.data : [];
    const blogsData =
      blogsRes.status === 'fulfilled' && !blogsRes.value.error ? blogsRes.value.data : [];
    const pricingData =
      pricingRes.status === 'fulfilled' && !pricingRes.value.error ? pricingRes.value.data : [];
    const leadsData =
      leadsRes.status === 'fulfilled' && !leadsRes.value.error ? leadsRes.value.data : [];
    const ordersData =
      ordersRes.status === 'fulfilled' && !ordersRes.value.error ? ordersRes.value.data : [];
    const testimonialsData =
      testimonialsRes.status === 'fulfilled' && !testimonialsRes.value.error
        ? testimonialsRes.value.data
        : [];

    const activeStatuses = new Set(['pending_review', 'confirmed', 'in_progress', 'review']);

    const stats = {
      projects: {
        total: projectsData.length,
        featured: projectsData.filter((p) => p.featured).length,
      },
      blogs: {
        total: blogsData.length,
        featured: blogsData.filter((b) => b.featured).length,
      },
      pricing: {
        total: pricingData.length,
        popular: pricingData.filter((p) => p.is_popular).length,
      },
      leads: {
        total: leadsData.length,
        unread: leadsData.filter((l) => l.status === 'unread').length,
      },
      orders: {
        total: ordersData.length,
        active: ordersData.filter((o) => activeStatuses.has(o.status)).length,
        completed: ordersData.filter((o) => o.status === 'completed').length,
      },
      testimonials: {
        total: testimonialsData.length,
        published: testimonialsData.filter((t) => t.is_published).length,
      },
      supabaseConnected: true,
      lastChecked: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, data: stats });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Gagal mengambil ringkasan statistik.',
        data: {
          projects: { total: 0, featured: 0 },
          blogs: { total: 0, featured: 0 },
          pricing: { total: 0, popular: 0 },
          leads: { total: 0, unread: 0 },
          orders: { total: 0, active: 0, completed: 0 },
          testimonials: { total: 0, published: 0 },
          supabaseConnected: false,
        },
      },
      { status: 500 }
    );
  }
}
