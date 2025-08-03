import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const PUBLIC_PATHS = ['/', '/auth/login', '/auth/register'];

const protectedRoutes = {
  '/superadmin': ['superadmin'],
  '/admin': ['admin', 'superadmin'],
  '/agent': ['agent', 'admin', 'superadmin'],
  '/user': ['user', 'agent', 'admin', 'superadmin'],
};

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Not logged in
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/auth/login';
    return NextResponse.redirect(url);
  }

  // Role-based access
  for (const [routePrefix, allowedRoles] of Object.entries(protectedRoutes)) {
    if (pathname.startsWith(routePrefix)) {
      if (!allowedRoles.includes(token.role)) {
        const url = req.nextUrl.clone();
        url.pathname = '/unauthorized';
        return NextResponse.redirect(url);
      }
    }
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    '/superadmin/:path*',
    '/admin/:path*',
    '/agent/:path*',
    '/user/:path*',
  ],
};