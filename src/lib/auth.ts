import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import type { SessionUser } from '@/types/auth';

export const JWT_NAME = 'mp_auth';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const EXPIRES_IN = '7d';

/** 🕊️ Signs a covenant token for the steward */
export function signToken(user: SessionUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: EXPIRES_IN });
}

/** 🔍 Verifies the token and returns the steward if valid */
export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

/** 🛐 Retrieves the steward from the cookie altar */
export async function getSessionUserFromCookies(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(JWT_NAME)?.value;
  return token ? verifyToken(token) : null;
}

/** 🔐 Sets the authentication seal on the steward’s headers */
export function setAuthCookie(headers: Headers, token: string): void {
  headers.append(
    'Set-Cookie',
    `${JWT_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`
  );
}

/** 🧼 Clears the authentication seal from the steward’s headers */
export function clearAuthCookie(headers: Headers): void {
  headers.append(
    'Set-Cookie',
    `${JWT_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}
