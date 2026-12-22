import { z } from 'zod';
import { recordError } from '@/domain/errorlog/server/errorLog';
import { getDb } from '@/lib/db';
import { readBody } from '@/lib/http';
import { allowHit, clientKey } from '@/lib/rateLimit';

const schema = z.object({
  path: z.string().max(2000),
  message: z.string().min(1).max(500),
  stack: z.string().max(4000).default(''),
});

/** 방문자 화면의 오류도 받아야 해서 로그인을 요구하지 않는다. */
export async function POST(request: Request) {
  const input = await readBody(request, schema);
  if (input) {
    const db = await getDb();
    const allowed =
      (await allowHit(db, `error:${clientKey(request.headers)}`, 10, 60_000)) &&
      (await allowHit(db, 'error:all', 200, 3_600_000));
    if (allowed) await recordError(db, { ...input, source: 'browser' });
  }
  return new Response(null, { status: 204 });
}
