import 'server-only';
import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';
import { verifyPassword } from './password';

export const SESSION_COOKIE = 'bs_session';
const TTL_MS = 1000 * 60 * 60 * 24 * 14;

export type Admin = { id: number; email: string };

export async function isSecureRequest() {
  const h = await headers();
  return (h.get('x-forwarded-proto') || '').includes('https') || process.env.COOKIE_SECURE === '1';
}

export async function createSession(userId: number) {
  const id = crypto.randomBytes(32).toString('base64url');
  db().prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(id, userId, Date.now() + TTL_MS);
  db().prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: await isSecureRequest(),
    path: '/',
    maxAge: TTL_MS / 1000,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id) db().prepare('DELETE FROM sessions WHERE id = ?').run(id);
  jar.delete(SESSION_COOKIE);
}

export async function getAdmin(): Promise<Admin | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const row = db()
    .prepare('SELECT u.id, u.email, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?')
    .get(id) as { id: number; email: string; expires_at: number } | undefined;
  if (!row || row.expires_at < Date.now()) return null;
  return { id: row.id, email: row.email };
}

export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

const attempts = new Map<string, { n: number; until: number }>();
export function loginThrottled(key: string) {
  const a = attempts.get(key);
  return !!a && a.n >= 5 && a.until > Date.now();
}
export function noteLoginFailure(key: string) {
  const a = attempts.get(key);
  const n = a && a.until > Date.now() ? a.n + 1 : 1;
  attempts.set(key, { n, until: Date.now() + 15 * 60 * 1000 });
}
export function clearLoginFailures(key: string) {
  attempts.delete(key);
}

export function checkCredentials(email: string, password: string) {
  const user = db().prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email.trim().toLowerCase()) as
    | { id: number; password_hash: string }
    | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  return user.id;
}

export function hasUsers() {
  return (db().prepare('SELECT COUNT(*) c FROM users').get() as { c: number }).c > 0;
}
