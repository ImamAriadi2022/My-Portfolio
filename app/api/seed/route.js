import { NextResponse } from 'next/server';
import { createServerClient } from '../../../lib/supabase/server';
import { requireAdminAuth } from '../../../lib/supabase/adminAuth';

async function getUserCount(supabase) {
  const { data, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1,
  });

  if (error) {
    throw error;
  }

  return Array.isArray(data?.users) ? data.users.length : 0;
}

export async function GET(request) {
  try {
    const supabase = createServerClient();
    const userCount = await getUserCount(supabase);
    const hasUsers = userCount > 0;

    const hasAuthHeader = Boolean(request.headers.get('authorization'));
    let isAdminAuthenticated = false;
    if (hasAuthHeader) {
      const auth = await requireAdminAuth(request);
      isAdminAuthenticated = auth.authorized;
    }

    return NextResponse.json({
      success: true,
      hasUsers,
      setupSecretRequired: Boolean(process.env.SEED_SECRET),
      isAdminAuthenticated,
    });
  } catch (error) {
    console.error('Seed GET status error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Gagal memeriksa status seeder admin.',
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, fullName, seedSecret } = body || {};

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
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
    const userCount = await getUserCount(supabase);
    const hasUsers = userCount > 0;
    const configuredSeedSecret = process.env.SEED_SECRET;

    if (configuredSeedSecret && !hasUsers) {
      if (seedSecret !== configuredSeedSecret) {
        return NextResponse.json(
          { success: false, error: 'Kode Seed Secret tidak valid.' },
          { status: 401 }
        );
      }
    }

    if (hasUsers) {
      const hasAuthHeader = Boolean(request.headers.get('authorization'));
      const authResult = hasAuthHeader
        ? await requireAdminAuth(request)
        : { authorized: false };
      const isValidSecret = Boolean(
        configuredSeedSecret && seedSecret === configuredSeedSecret
      );

      if (!authResult.authorized && !isValidSecret) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Akun admin sudah terdaftar. Halaman /seed otomatis terkunci demi keamanan. Silakan login terlebih dahulu di /admin/login.',
          },
          { status: 403 }
        );
      }
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: {
        role: 'admin',
        full_name: fullName?.trim() || 'Administrator',
      },
    });

    if (error) {
      const msg = error.message || 'Gagal membuat akun admin.';
      const isDuplicate =
        msg.toLowerCase().includes('already') ||
        msg.toLowerCase().includes('registered');
      return NextResponse.json(
        {
          success: false,
          error: isDuplicate ? 'Email ini sudah terdaftar di Supabase Auth.' : msg,
        },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Akun admin berhasil dibuat dan langsung aktif!',
        data: {
          id: data.user.id,
          email: data.user.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Seed POST create admin error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Terjadi kesalahan saat membuat akun admin.',
      },
      { status: 500 }
    );
  }
}
