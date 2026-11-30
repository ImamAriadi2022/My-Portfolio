export const HRD_MODE = 'hrd';
export const CLIENT_MODE = 'client';

/**
 * Resolve audience mode ('hrd' | 'client') from request/browser hostname.
 * - imam-ariadi.vercel.app (and *.vercel.app) -> 'client'
 * - imamdev.my.id / www.imamdev.my.id (*.imamdev.my.id) -> 'hrd'
 * - localhost / local dev -> optional ?mode=client|hrd query param, defaults to 'hrd'
 */
export function resolveAudienceModeFromHost(host = '', search = '') {
  const hostname = String(host || '')
    .split(':')[0]
    .trim()
    .toLowerCase();

  if (hostname === 'imam-ariadi.vercel.app' || hostname.endsWith('.vercel.app')) {
    return CLIENT_MODE;
  }

  if (
    hostname === 'imamdev.my.id' ||
    hostname === 'www.imamdev.my.id' ||
    hostname.endsWith('.imamdev.my.id')
  ) {
    return HRD_MODE;
  }

  if (search) {
    try {
      const paramMode = new URLSearchParams(search).get('mode');
      if (paramMode === CLIENT_MODE || paramMode === HRD_MODE) {
        return paramMode;
      }
    } catch {
      // Ignore malformed query string
    }
  }

  return HRD_MODE;
}
