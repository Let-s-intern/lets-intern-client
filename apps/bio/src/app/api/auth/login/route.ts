import { cookies } from 'next/headers';
import { z } from 'zod';
import { sessionSecret } from '@/domain/auth/server/session';
import {
  createToken,
  matchAccount,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from '@/domain/auth/server/token';
import { getDb } from '@/lib/db';
import { requireEnv } from '@/lib/env';
import { fail, readBody } from '@/lib/http';
import { allowHit, clientKey } from '@/lib/rateLimit';

const schema = z.object({
  id: z.string().max(200),
  password: z.string().max(200),
});

export async function POST(request: Request) {
  const input = await readBody(request, schema);
  if (!input) return fail('아이디와 비밀번호를 입력해 주세요');

  const key = `login:${clientKey(request.headers)}`;
  if (!(await allowHit(await getDb(), key, 10, 600_000))) {
    return fail('시도가 너무 많습니다. 10분 뒤 다시 시도해 주세요', 429);
  }
  const account = {
    id: requireEnv('BIO_LOGIN_ID'),
    password: requireEnv('BIO_LOGIN_PASSWORD'),
  };
  if (!matchAccount(input, account)) {
    return fail('아이디 또는 비밀번호가 맞지 않습니다', 401);
  }
  (await cookies()).set(
    SESSION_COOKIE,
    createToken(account.id, sessionSecret()),
    {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_SECONDS,
    },
  );
  return Response.json({ ok: true });
}
