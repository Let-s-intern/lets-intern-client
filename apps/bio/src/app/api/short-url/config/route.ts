import { z } from 'zod';
import { denyGuest } from '@/domain/auth/server/session';
import {
  clearConfig,
  readConfig,
  writeConfig,
} from '@/domain/shortlink/server/config';
import { checkConfig } from '@/domain/shortlink/server/shlink';
import { getDb } from '@/lib/db';
import { requireEnv } from '@/lib/env';
import { fail, readBody } from '@/lib/http';

const secret = () => requireEnv('BIO_SESSION_SECRET');

const bodySchema = z.object({
  baseUrl: z
    .string()
    .trim()
    .url()
    .regex(/^https:\/\//)
    .transform((value) => new URL(value).origin),
  /** 비우면 저장된 키를 그대로 쓴다 */
  apiKey: z.string().trim().max(200),
});

/** 키는 저장 여부만 알려주고 값은 돌려주지 않는다. */
export async function GET() {
  const denied = await denyGuest();
  if (denied) return denied;
  const { baseUrl, apiKey } = await readConfig(await getDb(), secret());
  return Response.json({ baseUrl, connected: Boolean(apiKey) });
}

export async function PUT(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const body = await readBody(request, bodySchema);
  if (!body) return fail('서버 주소를 https:// 로 시작하게 적어 주세요');
  const db = await getDb();
  const saved = await readConfig(db, secret());
  // 저장된 키가 새로 적은 다른 서버로 나가지 않게 한다
  const apiKey =
    body.apiKey || (saved.baseUrl === body.baseUrl ? saved.apiKey : '');
  if (!apiKey) return fail('API 키를 입력해 주세요');
  const config = { baseUrl: body.baseUrl, apiKey };
  const problem = await checkConfig(config);
  if (problem) return fail(problem.message, problem.status);
  await writeConfig(db, config, secret());
  return Response.json({ baseUrl: config.baseUrl, connected: true });
}

export async function DELETE() {
  const denied = await denyGuest();
  if (denied) return denied;
  await clearConfig(await getDb());
  return Response.json({ baseUrl: '', connected: false });
}
