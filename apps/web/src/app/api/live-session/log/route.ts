import { logLiveSessionEvents } from '@/domain/live-session-log/server/log.server';
import {
  isAllowedOrigin,
  parseLiveSessionLog,
} from '@/domain/live-session-log/server/parse';
import { after } from 'next/server';

const MAX_BODY_LENGTH = 64 * 1024;

/**
 * 라이브 세션(Jitsi 회의) 로그 수집. 웹(멘티)과 멘토 앱이 함께 쓴다.
 * 멘토 앱은 다른 출처라 preflight 없는 text/plain 본문으로 보낸다(no-cors, keepalive).
 */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!isAllowedOrigin(origin, host, process.env.NEXT_PUBLIC_MENTOR_URL)) {
    return new Response(null, { status: 403 });
  }

  const text = await request.text().catch(() => '');
  if (!text || text.length > MAX_BODY_LENGTH) {
    return new Response(null, { status: 400 });
  }

  let raw: unknown = null;
  try {
    raw = JSON.parse(text);
  } catch {
    // 아래에서 400
  }
  const batch = parseLiveSessionLog(raw);
  if (!batch) return new Response(null, { status: 400 });

  const userAgent = request.headers.get('user-agent')?.slice(0, 300) ?? null;
  after(() => logLiveSessionEvents(batch, userAgent));
  return new Response(null, {
    status: 204,
    headers: { 'Access-Control-Allow-Origin': origin! },
  });
}
