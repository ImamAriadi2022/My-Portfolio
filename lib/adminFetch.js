import { supabase } from './supabase/client';

/**
 * Fetch wrapper for Admin CMS API requests that attaches the active
 * Supabase Auth Bearer token.
 */
export async function adminFetch(url, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, {
    ...options,
    headers,
  });
}
