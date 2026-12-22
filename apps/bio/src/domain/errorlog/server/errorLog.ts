import { createHash } from 'node:crypto';
import type { Client } from '@libsql/client';
import { getDb } from '@/lib/db';

export interface ErrorInput {
  source: 'server' | 'browser';
  path: string;
  message: string;
  stack?: string;
}
export interface ErrorLog extends Required<ErrorInput> {
  id: string;
  count: number;
  lastAt: number;
}

const KST = 9 * 3_600_000;
const DAY = 24 * 3_600_000;

/** 한국 시간으로 오늘 0시. */
export function startOfToday(now: number): number {
  return Math.floor((now + KST) / DAY) * DAY - KST;
}

/** 로그는 하루치만 둔다. 예약 작업 없이, 쓰거나 볼 때마다 어제까지의 기록을 지운다. */
const purge = (now: number) => ({
  sql: 'DELETE FROM error_logs WHERE last_at < ?',
  args: [startOfToday(now)],
});

/** 같은 오류는 한 줄로 모으고 횟수를 센다. */
export async function recordError(
  db: Client,
  input: ErrorInput,
  now = Date.now(),
) {
  // 주소에 붙은 값에는 개인정보가 있을 수 있어 남기지 않는다
  const path = input.path.split(/[?#]/)[0].slice(0, 200);
  const message = input.message.slice(0, 500);
  const id = createHash('sha256')
    .update(JSON.stringify([input.source, path, message]))
    .digest('hex')
    .slice(0, 32);
  await db.batch(
    [
      purge(now),
      {
        sql: `INSERT INTO error_logs (id, source, path, message, stack, count, last_at)
          VALUES (?, ?, ?, ?, ?, 1, ?)
          ON CONFLICT (id) DO UPDATE SET
            count = count + 1, stack = excluded.stack, last_at = excluded.last_at`,
        args: [
          id,
          input.source,
          path,
          message,
          (input.stack ?? '').slice(0, 4000),
          now,
        ],
      },
    ],
    'write',
  );
}

export async function listErrors(
  db: Client,
  now = Date.now(),
): Promise<ErrorLog[]> {
  const [, { rows }] = await db.batch(
    [purge(now), 'SELECT * FROM error_logs ORDER BY last_at DESC LIMIT 200'],
    'write',
  );
  return rows.map((r) => ({
    id: String(r.id),
    source: r.source === 'browser' ? 'browser' : 'server',
    path: String(r.path),
    message: String(r.message),
    stack: String(r.stack),
    count: Number(r.count),
    lastAt: Number(r.last_at),
  }));
}

/** 서버 오류를 남긴다. 남기다 실패해도 원래 요청에는 영향을 주지 않는다. */
export async function captureServerError(error: unknown, path: string) {
  try {
    const { message, stack } =
      error instanceof Error ? error : new Error(String(error));
    await recordError(await getDb(), {
      source: 'server',
      path,
      message,
      stack,
    });
  } catch (e) {
    console.error('오류 로그를 저장하지 못했습니다', e);
  }
}
