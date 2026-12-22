import { type Client, createClient } from '@libsql/client';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  type Block,
  blockData,
  createBlock,
  createDoc,
} from '@/common/doc/schema';
import { toCsv } from '@/common/utils/csv';
import { migrate } from '@/lib/db';
import { allowHit } from '@/lib/rateLimit';
import {
  createPage,
  deletePage,
  getPage,
  getPageBySlug,
  listPages,
  renamePage,
  saveDoc,
} from './page/server/repo';
import {
  type EventInput,
  getReport,
  recordEvent,
} from './report/server/report';
import { isBot, toChannel, toDevice } from './report/utils/channel';
import { toRange } from './report/utils/period';
import { scrollDepth } from './report/utils/scroll';
import {
  insertSubmission,
  listGuestbook,
  listSubmissions,
  submitSchema,
  validateSubmission,
} from './submission/server/submission';

let db: Client;
beforeEach(async () => {
  db = createClient({ url: ':memory:' });
  await migrate(db);
});

describe('페이지 저장', () => {
  it('주소 중복을 막고 이름을 바꾼다', async () => {
    const a = await createPage(db, 'one');
    await createPage(db, 'two');
    expect(await createPage(db, 'one')).toBeNull();
    const c = await createPage(db, 'three', { utmSource: 'instagram' });
    expect((await getPage(db, c!))?.doc.settings.utmSource).toBe('instagram');
    await deletePage(db, c!);
    expect(await renamePage(db, a!, 'two')).toBe(false);
    expect(await renamePage(db, a!, 'three')).toBe(true);
    expect((await getPageBySlug(db, 'three'))?.id).toBe(a);
    expect(await listPages(db)).toHaveLength(2);
  });

  it('다른 사람이 먼저 저장했으면 덮어쓰지 않는다', async () => {
    const id = (await createPage(db, 'one'))!;
    const { doc, version } = (await getPage(db, id))!;
    doc.profile.title = '먼저';
    expect(await saveDoc(db, id, doc, version)).toBe(version + 1);
    doc.profile.title = '나중';
    expect(await saveDoc(db, id, doc, version)).toBeNull();
    expect((await getPage(db, id))?.doc.profile.title).toBe('먼저');
  });

  it('삭제하면 통계도 함께 지운다', async () => {
    const id = (await createPage(db, 'one'))!;
    await recordEvent(db, event({ pageId: id }));
    await deletePage(db, id);
    expect(await getPage(db, id)).toBeNull();
    expect((await getReport(db, id, 0, Date.now() + 1000)).totals.views).toBe(
      0,
    );
  });
});

const event = (extra: Partial<EventInput> = {}): EventInput => ({
  pageId: 'p',
  type: 'view',
  visitor: 'v1',
  session: 's1',
  channel: '인스타그램',
  country: 'KR',
  city: 'Seoul',
  device: 'iPhone',
  ...extra,
});

describe('통계', () => {
  const now = Date.parse('2026-12-22T00:30:00+09:00');

  it('방문, 클릭, 재방문, 체류를 집계한다', async () => {
    const day = 86_400_000;
    await recordEvent(db, event(), now - day);
    await recordEvent(db, event({ type: 'leave', dwell: 30 }), now - day);
    await recordEvent(db, event({ session: 's2' }), now);
    await recordEvent(
      db,
      event({ visitor: 'v2', session: 's3', channel: '구글' }),
      now,
    );
    const click = event({ type: 'click', session: 's2', blockId: 'b' });
    await recordEvent(db, { ...click, item: '첫째' }, now);
    await recordEvent(db, { ...click, item: '둘째' }, now);
    await recordEvent(db, event({ pageId: 'other' }), now);
    await recordEvent(db, event({ type: 'scroll', item: '0' }), now);
    await recordEvent(db, event({ type: 'scroll', item: '25' }), now);

    const { from, to } = toRange('week', '', '', now);
    const report = await getReport(db, 'p', from, to);
    expect(report.totals).toEqual({ views: 3, visitors: 2, clicks: 2 });
    expect(report.days).toHaveLength(7);
    // 자정 직후 기록도 한국 날짜로 센다
    expect(report.days[6]).toEqual({ day: '2026-12-22', views: 2, clicks: 2 });
    expect(report.blocks).toEqual([{ blockId: 'b', clicks: 2 }]);
    expect(report.items).toHaveLength(2);
    expect(report.scroll.map((s) => s.views)).toEqual([1, 1, 0, 0, 0]);
    expect(scrollDepth(0, 800, 800)).toBe(100);
    expect(scrollDepth(400, 800, 2400)).toBe(50);
    expect(report.channel[0]).toEqual({
      name: '인스타그램',
      views: 2,
      clicks: 2,
      returning: 1,
      dwell: 15,
    });
  });

  it('기간을 한국 날짜로 자른다', () => {
    const { from, to } = toRange('today', '', '', now);
    expect(from).toBe(Date.parse('2026-12-21T15:00:00Z'));
    expect(to - from).toBe(86_400_000);
    expect(toRange('custom', '2026-12-01', '2026-12-03', now).to).toBe(
      Date.parse('2026-12-04T00:00:00+09:00'),
    );
  });

  it('채널과 기기를 구분한다', () => {
    expect(toChannel('https://l.instagram.com/x', '', 'bio')).toBe(
      '인스타그램',
    );
    expect(toChannel('https://google.com', 'newsletter', 'bio')).toBe(
      'newsletter',
    );
    expect(toChannel('', '', 'bio')).toBe('직접 유입');
    expect(toChannel('https://bio/a', '', 'bio')).toBe('직접 유입');
    expect(toChannel('https://netflix.com', '', 'bio')).toBe('netflix.com');
    expect(toDevice('Mozilla/5.0 (iPhone; CPU)')).toBe('iPhone');
    expect(isBot('facebookexternalhit/1.1')).toBe(true);
    expect(isBot('Mozilla/5.0 (iPhone; CPU)')).toBe(false);
  });
});

describe('접수', () => {
  const doc = createDoc();
  const inquiry = {
    ...createBlock('inquiry'),
    id: 'q',
    data: blockData.inquiry.parse({ title: '문의' }),
  } as Block;
  const guestbook = { ...createBlock('guestbook'), id: 'g' } as Block;
  doc.blocks = [inquiry, guestbook];
  const input = (extra: object) =>
    submitSchema.parse({ pageId: 'p', ...extra });

  it('필수 항목과 동의를 확인한다', () => {
    const base = { kind: 'inquiry', blockId: 'q', message: '안녕' };
    const check = (extra: object) =>
      validateSubmission(doc, input({ ...base, ...extra }));
    expect(check({})).toContain('이메일');
    expect(check({ email: 'a' })).toContain('형식');
    expect(check({ email: 'a@b.co' })).toContain('동의');
    expect(check({ email: 'a@b.co', consent: true })).toBe('');
    expect(check({ blockId: 'g' })).toContain('접수할 수 없는');
    expect(check({ blockId: '없음' })).toContain('접수할 수 없는');
  });

  it('방명록에는 연락처를 내보내지 않고, 광고 동의자는 이메일별로 한 번만 나온다', async () => {
    await insertSubmission(
      db,
      input({
        kind: 'guestbook',
        blockId: 'g',
        name: '가',
        message: '나',
        email: 'x@y.co',
      }),
    );
    expect(JSON.stringify(await listGuestbook(db, 'p'))).not.toContain(
      'x@y.co',
    );
    for (const email of ['A@b.co', 'a@b.co']) {
      await insertSubmission(
        db,
        input({ kind: 'subscribe', email, marketing: true }),
      );
    }
    await insertSubmission(db, input({ kind: 'customer', email: 'no@b.co' }));
    expect(await listSubmissions(db, 'p', 'marketing')).toHaveLength(1);
    expect(await listSubmissions(db, 'p', 'subscribe')).toHaveLength(2);
  });

  it('짧은 시간에 몰린 요청을 막고 시간이 지나면 푼다', async () => {
    expect(await allowHit(db, 'k', 2, 1000, 0)).toBe(true);
    expect(await allowHit(db, 'k', 2, 1000, 1)).toBe(true);
    expect(await allowHit(db, 'k', 2, 1000, 2)).toBe(false);
    expect(await allowHit(db, 'k', 2, 1000, 5000)).toBe(true);
  });

  it('CSV 에서 수식 실행을 막는다', () => {
    expect(toCsv(['a'], [['=1+1'], ['say "hi"']])).toBe(
      '\uFEFF"a"\r\n"\'=1+1"\r\n"say ""hi"""',
    );
  });
});
