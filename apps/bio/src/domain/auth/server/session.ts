import { cookies } from 'next/headers';
import { requireEnv } from '@/lib/env';
import { SESSION_COOKIE, verifyToken } from './token';

/** 비밀번호까지 서명 키에 섞어, 비밀번호를 바꾸면 기존 세션이 무효가 되게 한다. */
export function sessionSecret(): string {
  return `${requireEnv('BIO_SESSION_SECRET')}:${requireEnv('BIO_LOGIN_PASSWORD')}`;
}

export async function isLoggedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifyToken(token, requireEnv('BIO_LOGIN_ID'), sessionSecret());
}

/** 편집 API 용. 로그인하지 않았으면 401 응답을 돌려준다. */
export async function denyGuest(): Promise<Response | null> {
  if (await isLoggedIn()) return null;
  return Response.json({ message: '로그인이 필요합니다' }, { status: 401 });
}
