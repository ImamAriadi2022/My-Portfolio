import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '../../../../lib/supabase/server';
import { requireAdminAuth } from '../../../../lib/supabase/adminAuth';

const ALLOWED_STATUSES = [
  'pending_review',
  'confirmed',
  'in_progress',
  'review',
  'completed',
  'cancelled',
];

export async function GET(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();
    const { data: ordersData, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (error.code === '42P01') {
        return NextResponse.json({ success: true, data: [], tablePending: true });
      }
      throw error;
    }

    const orders = ordersData || [];
    if (orders.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const orderIds = orders.map((o) => o.id);
    const testimonialMap = new Map();

    const { data: testData, error: testError } = await supabase
      .from('testimonials')
      .select('*')
      .in('order_id', orderIds);

    if (!testError && Array.isArray(testData)) {
      for (const t of testData) {
        testimonialMap.set(t.order_id, t);
      }
    }

    const enriched = orders.map((o) => ({
      ...o,
      testimonial: testimonialMap.get(o.id) || null,
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Admin GET orders error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil daftar pesanan.' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = await requireAdminAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { id, status, progress_percent, agreed_price, deadline, admin_notes } = body || {};

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID pesanan diperlukan untuk update.' },
        { status: 400 }
      );
    }

    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Status pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const row = {
      updated_at: new Date().toISOString(),
    };

    if (status !== undefined) {
      row.status = status;
      if (status === 'completed') {
        row.completed_at = new Date().toISOString();
      }
    }

    if (progress_percent !== undefined) {
      const pct = Math.max(0, Math.min(100, Number(progress_percent) || 0));
      row.progress_percent = Math.round(pct);
    } else if (status === 'completed') {
      row.progress_percent = 100;
    }

    if (agreed_price !== undefined) row.agreed_price = agreed_price || null;
    if (deadline !== undefined) row.deadline = deadline || null;
    if (admin_notes !== undefined) row.admin_notes = admin_notes || null;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('orders')
      .update(row)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/');

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Admin PUT orders error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memperbarui pesanan.' },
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
        { success: false, error: 'ID pesanan diperlukan untuk penghapusan.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { error } = await supabase.from('orders').delete().eq('id', id);

    if (error) throw error;

    revalidatePath('/');

    return NextResponse.json({ success: true, message: 'Pesanan berhasil dihapus.' });
  } catch (error) {
    console.error('Admin DELETE orders error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menghapus pesanan.' },
      { status: 500 }
    );
  }
}
