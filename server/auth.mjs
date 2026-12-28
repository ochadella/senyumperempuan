import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { AppError } from './rules.mjs';

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new AppError('SESSION_SECRET belum diisi di .env.local (minimal 32 karakter)', 500);
  return s;
};
const same = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const hash = (password, salt = randomBytes(16).toString('hex')) =>
  `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
export const verify = (password, stored) => !!stored && same(hash(password, stored.split(':')[0]), stored);

const sign = (body) => createHmac('sha256', secret()).update(body).digest('base64url');
export function token(data, hours = 24 * 7) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + hours * 36e5 })).toString('base64url');
  return `${body}.${sign(body)}`;
}
export function readToken(value) {
  const [body, mac] = String(value || '').split('.');
  if (!body || !mac || !same(sign(body), mac)) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  return data.exp > Date.now() ? data : null;
}
export function isAdminLogin(email, password, baru) {
  const e = process.env.ADMIN_EMAIL, p = process.env.ADMIN_PASSWORD;
  if (!e || !p || email !== e.toLowerCase()) return false;
  return baru ? verify(password, baru) : same(password, p);
}
