import { NextResponse } from 'next/server';
import { createServerClient } from '../../../../lib/supabase/server';
import { requireAuthUser } from '../../../../lib/supabase/clientAuth';

export async function GET(request) {
  const auth = await requireAuthUser(request);
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createServerClient();
    const { user } = auth;
    const meta = user.user_metadata || {};

    let profile = null;
    const { data, error } = await supabase
      .from('client_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      profile = data;
    } else if (error && error.code !== '42P01') {
      console.warn('Profile read warning:', error.message);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: profile?.full_name || meta.full_name || user.email?.split('@')[0] || '',
        phone: profile?.phone || meta.phone || '',
        company: profile?.company || meta.company || '',
        role: profile?.role || user.app_metadata?.role || meta.role || 'client',
      },
    });
  } catch (error) {
    console.error('GET /api/client/profile error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memuat profil.' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = await requireAuthUser(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const cleanName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const cleanPhone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const cleanCompany = typeof body?.company === 'string' ? body.company.trim() : '';

    if (!cleanName) {
      return NextResponse.json(
        { success: false, error: 'Nama lengkap wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();
    const { user } = auth;
    const existingRole = user.app_metadata?.role || user.user_metadata?.role || 'client';

    await supabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        role: existingRole,
        full_name: cleanName,
        phone: cleanPhone,
        company: cleanCompany,
      },
    });

    const { error: profileError } = await supabase.from('client_profiles').upsert(
      [
        {
          id: user.id,
          full_name: cleanName,
          phone: cleanPhone || null,
          company: cleanCompany || null,
          role: existingRole,
          updated_at: new Date().toISOString(),
        },
      ],
      { onConflict: 'id' }
    );

    if (profileError && profileError.code !== '42P01') {
      throw profileError;
    }

    return NextResponse.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: {
        id: user.id,
        email: user.email,
        fullName: cleanName,
        phone: cleanPhone,
        company: cleanCompany,
        role: existingRole,
      },
    });
  } catch (error) {
    console.error('PUT /api/client/profile error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memperbarui profil.' },
      { status: 500 }
    );
  }
}
