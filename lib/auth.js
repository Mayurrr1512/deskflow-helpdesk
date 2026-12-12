import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { isStaff } from './constants';

const COOKIE = 'deskflow_session';
const MAX_AGE = 60 * 60 * 8; // one 8-hour shift

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error('AUTH_SECRET is not set. Copy .env.example to .env.local.');
  return new TextEncoder().encode(s);
}

export async function createSession(user) {
  const token = await new SignJWT({ name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

// The signed-in user from the session cookie, or null.
export async function getSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.sub, name: payload.name, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export const jsonError = (message, status = 400) => NextResponse.json({ error: message }, { status });

// For API routes: returns { user } or { error: Response }.
export async function requireUser({ staff = false, admin = false } = {}) {
  const user = await getSession();
  if (!user) return { error: jsonError('Not signed in', 401) };
  if (admin && user.role !== 'admin') return { error: jsonError('Admins only', 403) };
  if (staff && !isStaff(user)) return { error: jsonError('Agents only', 403) };
  return { user };
}
