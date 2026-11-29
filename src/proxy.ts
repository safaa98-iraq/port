import { NextResponse, type NextRequest } from 'next/server';

/** Optimistic check only: real authorization happens in requireAdmin(). */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login') && !req.cookies.has('bs_session')) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }
  const res = NextResponse.next();
  res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

export const config = { matcher: ['/((?!_next/static|_next/image|api/|art/|fonts/|media/).*)'] };
