import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import type { SessionUser } from '@/types/auth';

export const JWT_NAME = 'mp_auth';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const EXPIRES_IN = '7d';

export function signToken(user: SessionUser) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): SessionUser | null {
  try { return jwt.verify(token, JWT_SECRET) as SessionUser; }
  catch { return null; }
}

export function getSessionUserFromCookies(): SessionUser | null {
  const token = cookies().get(JWT_NAME)?.value;
  return token ? verifyToken(token) : null;
}

export function setAuthCookie(headers: Headers, token: string) {
  headers.append(
    'Set-Cookie',
    `${JWT_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`
  );
}

export function clearAuthCookie(headers: Headers) {
  headers.append('Set-Cookie', `${JWT_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}
