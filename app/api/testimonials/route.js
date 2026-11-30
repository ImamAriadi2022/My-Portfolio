import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '../../../lib/supabase/server';
import { getOptionalAuthUser } from '../../../lib/supabase/clientAuth';

export async function GET() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      if (error.code === '42P01') {
        return NextResponse.json({ success: true, data: [] });
      }
      throw error;
    }

    return NextResponse.json({ success: true, data: data || [] });
  } catch (error) {
    console.error('GET /api/testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil testimoni.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { orderCode, trackingToken, clientName, company, rating, comment } = body || {};

    const cleanCode = typeof orderCode === 'string' ? orderCode.trim().toUpperCase() : '';
    const cleanToken = typeof trackingToken === 'string' ? trackingToken.trim() : '';
    const cleanName = typeof clientName === 'string' ? clientName.trim() : '';
    const cleanCompany = typeof company === 'string' ? company.trim() : '';
    const cleanComment = typeof comment === 'string' ? comment.trim() : '';
    const numericRating = Number(rating);

    if (!cleanCode || !cleanName) {
      return NextResponse.json(
        { success: false, error: 'Kode order dan nama pengulas wajib diisi.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating harus berupa angka bulat antara 1 sampai 5.' },
        { status: 400 }
      );
    }

    if (cleanComment.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Ulasan testimoni minimal 10 karakter.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_code', cleanCode)
      .maybeSingle();

    if (orderError) {
      if (orderError.code === '42P01') {
        return NextResponse.json(
          { success: false, error: 'Tabel orders/testimonials belum dibuat di Supabase.' },
          { status: 503 }
        );
      }
      throw orderError;
    }

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (order.status !== 'completed') {
      return NextResponse.json(
        { success: false, error: 'Testimoni hanya dapat dikirim setelah proyek berstatus Selesai.' },
        { status: 400 }
      );
    }

    const { user } = await getOptionalAuthUser(request);
    const isOwnerMember = Boolean(user?.id && order.client_id && user.id === order.client_id);
    const isValidGuestToken = Boolean(cleanToken && cleanToken === order.tracking_token);

    if (!isOwnerMember && !isValidGuestToken) {
      return NextResponse.json(
        { success: false, error: 'Anda tidak memiliki izin mengirim testimoni untuk pesanan ini.' },
        { status: 403 }
      );
    }

    const { data: existing } = await supabase
      .from('testimonials')
      .select('id')
      .eq('order_id', order.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Testimoni untuk pesanan ini sudah pernah dikirim.' },
        { status: 409 }
      );
    }

    const { data: inserted, error: insertError } = await supabase
      .from('testimonials')
      .insert([
        {
          order_id: order.id,
          client_id: order.client_id || null,
          client_name: cleanName,
          company: cleanCompany || order.company || null,
          project_title: order.service_title,
          rating: numericRating,
          comment: cleanComment,
          is_published: true,
        },
      ])
      .select()
      .single();

    if (insertError) throw insertError;

    revalidatePath('/');

    return NextResponse.json(
      {
        success: true,
        message: 'Terima kasih! Testimoni Anda berhasil dipublikasikan.',
        data: inserted,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/testimonials error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengirim testimoni.' },
      { status: 500 }
    );
  }
}
