import { createHmac } from 'node:crypto';
import type { Client } from '@libsql/client';
import { requireEnv } from './env';

/** IP 는 그대로 저장하지 않고 서명 키로 해시한다. */
export function clientKey(headers: Headers): string {
  const ip = headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  return createHmac('sha256', requireEnv('BIO_SESSION_SECRET'))
    .update(ip)
    .digest('hex')
    .slice(0, 24);
}

/** 창 안의 요청 수가 limit 을 넘으면 false. 지난 기록은 함께 지운다. */
export async function allowHit(
  db: Client,
  bucket: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): Promise<boolean> {
  const [, , count] = await db.batch(
    [
      {
        sql: 'DELETE FROM rate_hits WHERE bucket = ? AND ts < ?',
        args: [bucket, now - windowMs],
      },
      {
        sql: 'INSERT INTO rate_hits (bucket, ts) VALUES (?, ?)',
        args: [bucket, now],
      },
      {
        sql: 'SELECT COUNT(*) AS n FROM rate_hits WHERE bucket = ?',
        args: [bucket],
      },
    ],
    'write',
  );
  return Number(count.rows[0].n) <= limit;
}
