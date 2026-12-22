import { z } from 'zod';
import { safeUrl } from '@/common/doc/url';
import { denyGuest } from '@/domain/auth/server/session';
import { readConfig } from '@/domain/shortlink/server/config';
import { shorten } from '@/domain/shortlink/server/shlink';
import { getDb } from '@/lib/db';
import { requireEnv } from '@/lib/env';
import { fail, readBody } from '@/lib/http';

const bodySchema = z.object({ url: z.string().max(5000) });

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const body = await readBody(request, bodySchema);
  const url = safeUrl(body?.url ?? '');
  if (!/^https?:/.test(url)) return fail('줄일 주소를 확인해 주세요');
  const result = await shorten(
    url,
    await readConfig(await getDb(), requireEnv('BIO_SESSION_SECRET')),
  );
  return 'shortUrl' in result
    ? Response.json(result)
    : fail(result.message, result.status);
}
