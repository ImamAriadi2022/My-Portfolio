import { NextResponse } from 'next/server';
import { createServerClient } from './server';

/**
 * Resolve authenticated Supabase user from Authorization Bearer header if present.
 * Returns { user: null, error: null } when no Authorization header is supplied.
 */
export async function getOptionalAuthUser(request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return { user: null, error: null };
  }

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return { user: null, error: error || new Error('Invalid session token') };
    }
    return { user: data.user, error: null };
  } catch (err) {
    return { user: null, error: err };
  }
}

/**
 * Require any valid authenticated Supabase user (used by client portal APIs).
 */
export async function requireAuthUser(request) {
  const { user, error } = await getOptionalAuthUser(request);

  if (!user || error) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Silakan login terlebih dahulu untuk mengakses data akun Anda.' },
        { status: 401 }
      ),
    };
  }

  return { authorized: true, user };
}
