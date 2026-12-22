import { z } from 'zod';
import { safeUrl } from '@/common/doc/url';
import { denyGuest } from '@/domain/auth/server/session';
import { captureServerError } from '@/domain/errorlog/server/errorLog';
import { readConfig } from '@/domain/shortlink/server/config';
import { shorten } from '@/domain/shortlink/server/shlink';
import { getDb } from '@/lib/db';
import { requireEnv } from '@/lib/env';
import { fail, readBody } from '@/lib/http';

const SELF = '/api/short-url';
const bodySchema = z.object({
  url: z.string().max(5000),
  tags: z.array(z.string().max(200)).max(5).default([]),
});

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const body = await readBody(request, bodySchema);
  const url = safeUrl(body?.url ?? '');
  if (!/^https?:/.test(url)) return fail('줄일 주소를 확인해 주세요');
  const result = await shorten(
    url,
    body?.tags ?? [],
    await readConfig(await getDb(), requireEnv('BIO_SESSION_SECRET')),
  );
  if ('shortUrl' in result) return Response.json(result);
  if (result.detail) {
    await captureServerError(`Shlink 요청 실패: ${result.detail}`, SELF);
  }
  return fail(result.message, result.status);
}
