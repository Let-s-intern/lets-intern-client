import { type Client, createClient } from '@libsql/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { migrate } from '@/lib/db';
import { listErrors, recordError, startOfToday } from './errorLog';

let db: Client;
beforeEach(async () => {
  db = createClient({ url: ':memory:' });
  await migrate(db);
});

const at = (iso: string) => Date.parse(iso);
const error = {
  source: 'server',
  path: '/api/pages?email=a@b.c',
  message: '실패',
} as const;

describe('에러 로그', () => {
  it('하루의 시작은 한국 시간 0시다', () => {
    const midnight = at('2026-12-23T00:00:00+09:00');
    expect(startOfToday(at('2026-12-23T00:00:00+09:00'))).toBe(midnight);
    expect(startOfToday(at('2026-12-23T23:59:59+09:00'))).toBe(midnight);
  });

  it('같은 오류는 한 줄로 모으고 주소에 붙은 값은 버린다', async () => {
    const now = at('2026-12-23T10:00:00+09:00');
    await recordError(db, error, now);
    await recordError(db, error, now + 1000);
    await recordError(db, { ...error, message: '다른 실패' }, now + 2000);
    const logs = await listErrors(db, now + 3000);
    expect(logs.map((l) => [l.message, l.count])).toEqual([
      ['다른 실패', 1],
      ['실패', 2],
    ]);
    expect(logs[1].path).toBe('/api/pages');
  });

  it('날이 바뀌면 전날 기록을 지운다', async () => {
    await recordError(db, error, at('2026-12-23T23:59:00+09:00'));
    expect(await listErrors(db, at('2026-12-23T23:59:30+09:00'))).toHaveLength(
      1,
    );
    expect(await listErrors(db, at('2026-12-24T00:00:01+09:00'))).toEqual([]);
    const { rows } = await db.execute('SELECT id FROM error_logs');
    expect(rows).toHaveLength(0);
  });
});
