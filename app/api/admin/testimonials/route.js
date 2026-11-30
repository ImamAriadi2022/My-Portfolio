import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '../../../../lib/supabase/server';
import { requireAdminAuth } from '../../../../lib/supabase/adminAuth';

export async function GET(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (error.code === '42P01') {
        return NextResponse.json({ success: true, data: [], tablePending: true });
      }
      throw error;
    }

    return NextResponse.json({ success: true, data: data || [] });
  } catch (error) {
    console.error('Admin GET testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil daftar testimoni.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { client_name, company, project_title, rating, comment, is_published } = body || {};

    if (!client_name?.trim() || !project_title?.trim() || !comment?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Nama klien, nama proyek, dan isi testimoni wajib diisi.' },
        { status: 400 }
      );
    }

    const numericRating = Number(rating ?? 5);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating harus antara 1 sampai 5.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('testimonials')
      .insert([
        {
          client_name: client_name.trim(),
          company: company?.trim() || null,
          project_title: project_title.trim(),
          rating: numericRating,
          comment: comment.trim(),
          is_published: is_published !== undefined ? Boolean(is_published) : true,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/');

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    console.error('Admin POST testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menambah testimoni.' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { id, client_name, company, project_title, rating, comment, is_published } = body || {};

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID testimoni diperlukan untuk update.' },
        { status: 400 }
      );
    }

    const row = {
      updated_at: new Date().toISOString(),
    };

    if (client_name !== undefined) {
      if (!String(client_name).trim()) {
        return NextResponse.json(
          { success: false, error: 'Nama klien tidak boleh kosong.' },
          { status: 400 }
        );
      }
      row.client_name = String(client_name).trim();
    }
    if (company !== undefined) row.company = company ? String(company).trim() : null;
    if (project_title !== undefined) {
      if (!String(project_title).trim()) {
        return NextResponse.json(
          { success: false, error: 'Nama proyek tidak boleh kosong.' },
          { status: 400 }
        );
      }
      row.project_title = String(project_title).trim();
    }
    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        return NextResponse.json(
          { success: false, error: 'Rating harus berupa angka 1 sampai 5.' },
          { status: 400 }
        );
      }
      row.rating = numericRating;
    }
    if (comment !== undefined) {
      if (!String(comment).trim()) {
        return NextResponse.json(
          { success: false, error: 'Isi ulasan tidak boleh kosong.' },
          { status: 400 }
        );
      }
      row.comment = String(comment).trim();
    }
    if (is_published !== undefined) row.is_published = Boolean(is_published);

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('testimonials')
      .update(row)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/');

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Admin PUT testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memperbarui testimoni.' },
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
        { success: false, error: 'ID testimoni diperlukan untuk penghapusan.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { error } = await supabase.from('testimonials').delete().eq('id', id);

    if (error) throw error;

    revalidatePath('/');

    return NextResponse.json({ success: true, message: 'Testimoni berhasil dihapus.' });
  } catch (error) {
    console.error('Admin DELETE testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menghapus testimoni.' },
      { status: 500 }
    );
  }
}
