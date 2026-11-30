import { NextResponse } from 'next/server';
import { createServerClient } from './server';

/**
 * Verify admin authentication from the Authorization Bearer token,
 * reject client-role accounts, and enforce optional ADMIN_EMAILS allowlist.
 */
export async function requireAdminAuth(request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Unauthorized. Silakan login sebagai admin.' },
        { status: 401 }
      ),
    };
  }

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return {
        authorized: false,
        response: NextResponse.json(
          { success: false, error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' },
          { status: 401 }
        ),
      };
    }

    const metaRole = data.user.app_metadata?.role || data.user.user_metadata?.role;
    if (metaRole === 'client') {
      return {
        authorized: false,
        response: NextResponse.json(
          { success: false, error: 'Akun klien tidak memiliki akses ke Admin CMS.' },
          { status: 403 }
        ),
      };
    }

    // Check client_profiles table in case role was assigned there
    try {
      const { data: profileRow, error: profileErr } = await supabase
        .from('client_profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!profileErr && profileRow?.role === 'client') {
        return {
          authorized: false,
          response: NextResponse.json(
            { success: false, error: 'Akun klien tidak memiliki akses ke Admin CMS.' },
            { status: 403 }
          ),
        };
      }
    } catch {
      // Ignore if client_profiles migration hasn't been executed yet
    }

    const adminEmailsRaw = process.env.ADMIN_EMAILS;
    if (adminEmailsRaw && adminEmailsRaw.trim()) {
      const allowedEmails = adminEmailsRaw
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);
      const userEmail = data.user.email?.toLowerCase();

      if (!userEmail || !allowedEmails.includes(userEmail)) {
        return {
          authorized: false,
          response: NextResponse.json(
            { success: false, error: 'Forbidden. Akun ini tidak memiliki akses admin.' },
            { status: 403 }
          ),
        };
      }
    }

    return { authorized: true, user: data.user };
  } catch (err) {
    console.error('Admin auth verification error:', err);
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Gagal memverifikasi sesi admin.' },
        { status: 500 }
      ),
    };
  }
}
