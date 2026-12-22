import { z } from 'zod';
import { isLoggedIn } from '@/domain/auth/server/session';
import { getPage } from '@/domain/page/server/repo';
import { recordEvent } from '@/domain/report/server/report';
import { isBot, toChannel, toDevice } from '@/domain/report/utils/channel';
import { isScrollStep } from '@/domain/report/utils/scroll';
import { getDb } from '@/lib/db';
import { readBody } from '@/lib/http';
import { allowHit, clientKey } from '@/lib/rateLimit';

const schema = z.object({
  pageId: z.string().max(64),
  type: z.enum(['view', 'click', 'leave', 'scroll']),
  visitor: z.string().min(8).max(64),
  session: z.string().min(8).max(64),
  blockId: z.string().max(64).optional(),
  item: z.string().max(200).optional(),
  referrer: z.string().max(2000).default(''),
  utmSource: z.string().max(200).default(''),
  dwell: z.number().min(0).max(3600).optional(),
});

const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const input = await readBody(request, schema);
  const { headers } = request;
  const agent = headers.get('user-agent') ?? '';
  // 봇과 로그인한 직원의 방문은 통계에 넣지 않는다
  if (!input || isBot(agent) || (await isLoggedIn())) return done();

  const db = await getDb();
  if (!(await allowHit(db, `track:${clientKey(headers)}`, 300, 60_000))) {
    return done();
  }
  if (input.type === 'scroll' && !isScrollStep(input.item)) return done();
  if (!(await getPage(db, input.pageId))) return done();

  const { referrer, utmSource, ...event } = input;
  await recordEvent(db, {
    ...event,
    channel: toChannel(referrer, utmSource, headers.get('host') ?? ''),
    country: headers.get('x-vercel-ip-country') ?? '알 수 없음',
    city: decodeURIComponent(headers.get('x-vercel-ip-city') ?? '알 수 없음'),
    device: toDevice(agent),
  });
  return done();
}
