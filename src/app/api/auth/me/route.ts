import { NextResponse } from 'next/server';
import { getSessionUserFromCookies } from '@/lib/auth';

export async function GET() {
  const user = getSessionUserFromCookies();
  if (!user) return NextResponse.json({ ok: false, user: null }, { status: 401 });
  return NextResponse.json({ ok: true, user });
}
