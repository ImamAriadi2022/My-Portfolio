import { NextResponse } from 'next/server';

export function middleware(request) {
  const host = request.headers.get('host') || '';
  const hostname = host.split(':')[0].trim().toLowerCase();
  const { pathname } = request.nextUrl;

  const response = NextResponse.next();

  if (
    hostname === 'imam-ariadi.vercel.app' ||
    hostname.endsWith('.vercel.app') ||
    pathname.startsWith('/seed') ||
    pathname.startsWith('/admin')
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|assets/|img/|komponen/).*)',
  ],
};
