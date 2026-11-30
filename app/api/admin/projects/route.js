import { createServerClient } from '../../../../lib/supabase/server';
import { requireAdminAuth } from '../../../../lib/supabase/adminAuth';
import { sortProjectsByNewest } from '../../../../lib/projectDate';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

function normalizeProjectDate(val) {
  if (!val || typeof val !== 'string') return null;
  const trimmed = val.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
}

function normalizeOptionalUrl(val) {
  if (!val || typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed === '#') return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

const EXTENDED_COLUMNS = ['project_date', 'role_label', 'highlight', 'project_status'];

function isMissingExtendedColumnError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  if (code !== '42703' && code !== 'PGRST204') return false;
  return EXTENDED_COLUMNS.some((col) => msg.includes(col));
}

function stripExtendedColumns(row) {
  const copy = { ...row };
  for (const col of EXTENDED_COLUMNS) {
    delete copy[col];
  }
  return copy;
}

export async function GET(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ success: true, data: sortProjectsByNewest(data || []) });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil data proyek.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const {
      title,
      category,
      roleLabel,
      role_label,
      description,
      highlight,
      goal,
      architecture,
      features,
      image,
      images,
      technologies,
      type,
      projectStatus,
      project_status,
      demoUrl,
      githubUrl,
      details,
      projectDate,
      project_date,
      featured,
    } = body;

    if (!title || !category || !image) {
      return NextResponse.json(
        { success: false, error: 'Judul, kategori filter, dan gambar mockup/cover wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const resolvedDate = normalizeProjectDate(projectDate ?? project_date);
    const resolvedDemoUrl = normalizeOptionalUrl(demoUrl);
    const resolvedGithubUrl = normalizeOptionalUrl(githubUrl);
    const resolvedStatus =
      (projectStatus ?? project_status)?.trim() ||
      (resolvedDemoUrl ? 'Production' : 'Case Study');
    const resolvedRoleLabel = (roleLabel ?? role_label)?.trim() || null;
    const resolvedHighlight = highlight?.trim() || null;

    const row = {
      title: title.trim(),
      category,
      role_label: resolvedRoleLabel,
      description: description?.trim() || null,
      highlight: resolvedHighlight,
      goal: goal?.trim() || null,
      architecture: architecture?.trim() || null,
      features: Array.isArray(features) ? features : [],
      image,
      images: Array.isArray(images) && images.length > 0 ? images : [image],
      technologies: Array.isArray(technologies) ? technologies : [],
      type: resolvedDemoUrl ? 'demo' : type || 'project',
      project_status: resolvedStatus,
      demo_url: resolvedDemoUrl,
      github_url: resolvedGithubUrl,
      details: details?.trim() || null,
      project_date: resolvedDate,
      featured: Boolean(featured),
    };

    let notice;
    let { data, error } = await supabase
      .from('projects')
      .insert([row])
      .select()
      .single();

    if (error && isMissingExtendedColumnError(error)) {
      const fallbackRow = stripExtendedColumns(row);
      const retry = await supabase
        .from('projects')
        .insert([fallbackRow])
        .select()
        .single();
      data = retry.data;
      error = retry.error;
      notice =
        'Proyek tersimpan! Jalankan supabase/extend5.sql di Supabase SQL Editor agar atribut baru (role, highlight, status, tanggal) ikut tersimpan.';
    }

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/all-projects');

    return NextResponse.json(notice ? { success: true, data, notice } : { success: true, data });
  } catch (error) {
    console.error('Admin POST project error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menyimpan proyek.' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID proyek diperlukan untuk update.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const row = {};
    if (updates.title !== undefined) row.title = updates.title?.trim() || updates.title;
    if (updates.category !== undefined) row.category = updates.category;
    if (updates.roleLabel !== undefined || updates.role_label !== undefined) {
      const rl = updates.roleLabel ?? updates.role_label;
      row.role_label = rl ? String(rl).trim() : null;
    }
    if (updates.description !== undefined) row.description = updates.description?.trim() || null;
    if (updates.highlight !== undefined) {
      row.highlight = updates.highlight ? String(updates.highlight).trim() : null;
    }
    if (updates.goal !== undefined) row.goal = updates.goal?.trim() || null;
    if (updates.architecture !== undefined) row.architecture = updates.architecture?.trim() || null;
    if (updates.features !== undefined) row.features = updates.features;
    if (updates.image !== undefined) row.image = updates.image;
    if (updates.images !== undefined) row.images = updates.images;
    if (updates.technologies !== undefined) row.technologies = updates.technologies;
    if (updates.demoUrl !== undefined) {
      row.demo_url = normalizeOptionalUrl(updates.demoUrl);
    }
    if (updates.githubUrl !== undefined) {
      row.github_url = normalizeOptionalUrl(updates.githubUrl);
    }
    if (updates.type !== undefined) {
      row.type = row.demo_url ? 'demo' : updates.type;
    }
    if (updates.projectStatus !== undefined || updates.project_status !== undefined) {
      const ps = updates.projectStatus ?? updates.project_status;
      row.project_status = ps ? String(ps).trim() : null;
    }
    if (updates.details !== undefined) row.details = updates.details?.trim() || null;
    if (updates.projectDate !== undefined || updates.project_date !== undefined) {
      row.project_date = normalizeProjectDate(updates.projectDate ?? updates.project_date);
    }
    if (updates.featured !== undefined) row.featured = Boolean(updates.featured);

    let notice;
    let { data, error } = await supabase
      .from('projects')
      .update(row)
      .eq('id', id)
      .select()
      .single();

    if (error && isMissingExtendedColumnError(error)) {
      const fallbackRow = stripExtendedColumns(row);
      const retry = await supabase
        .from('projects')
        .update(fallbackRow)
        .eq('id', id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
      notice =
        'Perubahan tersimpan! Jalankan supabase/extend5.sql di Supabase SQL Editor agar atribut baru (role, highlight, status, tanggal) ikut tersimpan.';
    }

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/all-projects');

    return NextResponse.json(notice ? { success: true, data, notice } : { success: true, data });
  } catch (error) {
    console.error('Admin PUT project error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memperbarui proyek.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID proyek diperlukan untuk penghapusan.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { error } = await supabase.from('projects').delete().eq('id', id);

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/all-projects');

    return NextResponse.json({ success: true, message: 'Proyek berhasil dihapus.' });
  } catch (error) {
    console.error('Admin DELETE project error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menghapus proyek.' },
      { status: 500 }
    );
  }
}
