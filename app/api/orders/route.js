import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createServerClient } from '../../../lib/supabase/server';
import { getOptionalAuthUser, requireAuthUser } from '../../../lib/supabase/clientAuth';

function generateOrderCode() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${year}-${suffix}`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      company,
      packageId,
      serviceTitle,
      agreedPrice,
      deadline,
      brief,
      referenceUrl,
    } = body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanService = typeof serviceTitle === 'string' ? serviceTitle.trim() : '';
    const cleanBrief = typeof brief === 'string' ? brief.trim() : '';

    if (!cleanName || !cleanEmail || !cleanService || !cleanBrief) {
      return NextResponse.json(
        {
          success: false,
          error: 'Nama, email, jenis layanan/proyek, dan detail brief wajib diisi.',
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: 'Format email tidak valid.' },
        { status: 400 }
      );
    }

    const { user } = await getOptionalAuthUser(request);
    const supabase = createServerClient();

    const orderCode = generateOrderCode();
    const trackingToken = crypto.randomUUID().replace(/-/g, '');

    const row = {
      order_code: orderCode,
      tracking_token: trackingToken,
      client_id: user ? user.id : null,
      guest_name: cleanName,
      guest_email: cleanEmail,
      guest_phone: typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      company: typeof company === 'string' && company.trim() ? company.trim() : null,
      package_id: typeof packageId === 'string' && packageId.trim() ? packageId.trim() : null,
      service_title: cleanService,
      agreed_price: typeof agreedPrice === 'string' && agreedPrice.trim() ? agreedPrice.trim() : null,
      deadline: typeof deadline === 'string' && deadline.trim() ? deadline.trim() : null,
      brief: cleanBrief,
      reference_url: typeof referenceUrl === 'string' && referenceUrl.trim() ? referenceUrl.trim() : null,
      status: 'pending_review',
      progress_percent: 0,
    };

    const { data: insertedOrder, error } = await supabase
      .from('orders')
      .insert([row])
      .select()
      .single();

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

    const targetWa = '6285788322061';
    const waLines = [
      `Halo Mas Imam! Saya baru saja membuat pesanan proyek di website.`,
      ``,
      `*Kode Order:* ${orderCode}`,
      `*Nama:* ${cleanName}${row.company ? ` (${row.company})` : ''}`,
      `*Layanan / Proyek:* ${cleanService}`,
      row.agreed_price ? `*Kesepakatan Harga:* ${row.agreed_price}` : null,
      row.deadline ? `*Target Deadline:* ${row.deadline}` : null,
      ``,
      `Mohon konfirmasinya untuk langkah selanjutnya. Terima kasih!`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const whatsappUrl = `https://wa.me/${targetWa}?text=${encodeURIComponent(waLines)}`;
    const trackingPath = `/order/track?code=${encodeURIComponent(orderCode)}&token=${encodeURIComponent(trackingToken)}`;

    return NextResponse.json(
      {
        success: true,
        message: 'Pesanan proyek berhasil dicatat!',
        data: insertedOrder,
        trackingPath,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mencatat pesanan proyek.' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  const auth = await requireAuthUser(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();
    const { data: ordersData, error } = await supabase
      .from('orders')
      .select('*')
      .eq('client_id', auth.user.id)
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

    const { data: testimonialsData, error: testError } = await supabase
      .from('testimonials')
      .select('*')
      .in('order_id', orderIds);

    if (!testError && Array.isArray(testimonialsData)) {
      for (const t of testimonialsData) {
        testimonialMap.set(t.order_id, t);
      }
    }

    const enriched = orders.map((o) => ({
      ...o,
      testimonial: testimonialMap.get(o.id) || null,
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil riwayat pesanan.' },
      { status: 500 }
    );
  }
}
