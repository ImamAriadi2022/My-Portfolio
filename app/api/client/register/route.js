import { NextResponse } from 'next/server';
import { createServerClient } from '../../../../lib/supabase/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, email, phone, company, password } = body || {};

    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanCompany = typeof company === 'string' ? company.trim() : '';

    if (!cleanName) {
      return NextResponse.json(
        { success: false, error: 'Nama lengkap wajib diisi.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: 'Masukkan alamat email yang valid.' },
        { status: 400 }
      );
    }

    if (typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi minimal harus 8 karakter.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();

    const { data, error } = await supabase.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: {
        role: 'client',
        full_name: cleanName,
        phone: cleanPhone,
        company: cleanCompany,
      },
    });

    if (error) {
      const msg = error.message || 'Gagal mendaftarkan akun pelanggan.';
      const isDuplicate =
        msg.toLowerCase().includes('already') ||
        msg.toLowerCase().includes('registered');
      return NextResponse.json(
        {
          success: false,
          error: isDuplicate
            ? 'Email ini sudah terdaftar. Silakan login menggunakan akun Anda.'
            : msg,
        },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    // Best-effort profile insert (gracefully skips if extend3.sql hasn't run yet)
    try {
      const { error: profileError } = await supabase.from('client_profiles').upsert(
        [
          {
            id: data.user.id,
            full_name: cleanName,
            phone: cleanPhone || null,
            company: cleanCompany || null,
            role: 'client',
          },
        ],
        { onConflict: 'id' }
      );
      if (profileError && profileError.code !== '42P01') {
        console.warn('client_profiles upsert warning:', profileError.message);
      }
    } catch (profileErr) {
      console.warn('client_profiles notice:', profileErr?.message || profileErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Pendaftaran berhasil! Akun pelanggan Anda sudah aktif.',
        data: {
          id: data.user.id,
          email: data.user.email,
          fullName: cleanName,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Client register error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Terjadi kesalahan saat mendaftar.' },
      { status: 500 }
    );
  }
}
