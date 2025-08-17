import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_NAME = 'mp_auth';
const PUBLIC = ['/', '/login', '/mantle', '/fire', '/resources'];
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-secret-change-me');

function isPublic(path: string) {
  return PUBLIC.includes(path) || path.startsWith('/api/auth');
}

function roleAllowed(path: string, role?: string) {
  if (path.startsWith('/client')) return role === 'client' || role === 'manager' || role === 'admin';
  if (path.startsWith('/qms'))    return role === 'admin'  || role === 'manager' || role === 'staff';
  return true;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isPublic(pathname)) return NextResponse.next();

  const token = req.cookies.get(JWT_NAME)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  let payload: any;
  try {
    const v = await jwtVerify(token, secret);
    payload = v.payload;
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  if (!roleAllowed(pathname, payload?.role as string | undefined)) {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/qms/:path*', '/client/:path*'],
};
