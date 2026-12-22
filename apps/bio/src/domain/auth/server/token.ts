import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'bio_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

function same(a: string, b: string): boolean {
  const hash = (v: string) => createHash('sha256').update(v).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createToken(id: string, secret: string, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ id, exp: now + SESSION_SECONDS * 1000 }),
  ).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** 서명, 만료, 현재 env 계정과의 일치를 모두 본다. 계정을 바꾸면 이전 세션은 끊긴다. */
export function verifyToken(
  token: string | undefined,
  id: string,
  secret: string,
  now = Date.now(),
): boolean {
  const [payload, signature] = token?.split('.') ?? [];
  if (!payload || !signature || !same(signature, sign(payload, secret))) {
    return false;
  }
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return data.id === id && data.exp > now;
}

export function matchAccount(
  input: { id: string; password: string },
  account: { id: string; password: string },
): boolean {
  const idOk = same(input.id, account.id);
  const passwordOk = same(input.password, account.password);
  return idOk && passwordOk;
}
