import { NextRequest, NextResponse } from 'next/server';
import { USERS } from '@/data/users';
import { signToken, setAuthCookie } from '@/lib/auth';
import type { SessionUser } from '@/types/auth';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  const u = USERS.find(x => x.email === email && x.password === password);
  if (!u) return NextResponse.json({ ok: false, error: 'Invalid credentials' }, { status: 401 });

  const user: SessionUser = { id: u.id, name: u.name, email: u.email, role: u.role };
  const token = signToken(user);

  const res = NextResponse.json({ ok: true, user });
  setAuthCookie(res.headers, token);
  return res;
}
