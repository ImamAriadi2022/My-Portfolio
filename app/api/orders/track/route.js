import { NextResponse } from 'next/server';
import { createServerClient } from '../../../../lib/supabase/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawCode = searchParams.get('code') || '';
    const rawToken = searchParams.get('token') || '';
    const rawEmail = searchParams.get('email') || '';

    const code = rawCode.trim().toUpperCase();
    const token = rawToken.trim();
    const email = rawEmail.trim().toLowerCase();

    if (!code || (!token && !email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Masukkan Kode Order beserta Token Tracking atau Email pemesan.',
        },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_code', code)
      .maybeSingle();

    if (error) {
      if (error.code === '42P01') {
        return NextResponse.json(
          {
            success: false,
            error: 'Tabel orders belum dibuat. Jalankan supabase/extend3.sql di Supabase SQL Editor.',
          },
          { status: 503 }
        );
      }
      throw error;
    }

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Pesanan tidak ditemukan. Pastikan kode order benar.' },
        { status: 404 }
      );
    }

    const tokenMatches = Boolean(token && order.tracking_token === token);
    const emailMatches = Boolean(
      email && order.guest_email && order.guest_email.toLowerCase() === email
    );

    if (!tokenMatches && !emailMatches) {
      return NextResponse.json(
        { success: false, error: 'Kode order atau verifikasi email/token tidak cocok.' },
        { status: 403 }
      );
    }

    let testimonial = null;
    const { data: testData, error: testError } = await supabase
      .from('testimonials')
      .select('*')
      .eq('order_id', order.id)
      .maybeSingle();

    if (!testError && testData) {
      testimonial = testData;
    }

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        order_code: order.order_code,
        trackingToken: order.tracking_token,
        guest_name: order.guest_name,
        company: order.company,
        package_id: order.package_id,
        service_title: order.service_title,
        agreed_price: order.agreed_price,
        deadline: order.deadline,
        brief: order.brief,
        reference_url: order.reference_url,
        status: order.status,
        progress_percent: order.progress_percent,
        admin_notes: order.admin_notes,
        completed_at: order.completed_at,
        created_at: order.created_at,
        updated_at: order.updated_at,
        testimonial,
        canSubmitTestimonial: order.status === 'completed' && !testimonial,
      },
    });
  } catch (error) {
    console.error('GET /api/orders/track error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal melacak pesanan.' },
      { status: 500 }
    );
  }
}
