/**
 * 브라우저(웹·멘토 앱 JitsiEmbed)가 보낸 라이브 세션 로그 묶음을 검증한다.
 * 아는 필드만 고르고 문자열은 길이를 자른다. 형식이 틀리면 null.
 */

export const LIVE_SESSION_EVENTS = [
  'open',
  'close',
  'connection_status',
  'joined',
  'left',
  'heartbeat',
  'page_hide',
  'media_check',
  'mic_error',
  'camera_error',
  'connection_failed',
  'peer_connection_failure',
  'error_occurred',
  'jitsi_log',
  'suspend_detected',
  'kicked_out',
  'ready_to_close',
  'audio_mute_changed',
  'video_mute_changed',
  'audio_availability_changed',
  'video_availability_changed',
  'participant_joined',
  'participant_left',
  'device_list_changed',
  'browser_support',
] as const;

export type LiveSessionEventName = (typeof LIVE_SESSION_EVENTS)[number];

const LEVELS = ['info', 'warn', 'error'] as const;
const ROLES = ['MENTOR', 'MENTEE'] as const;
const APPS = ['web', 'mentor'] as const;

const MAX_EVENTS = 50;
const SHORT = 200;
const LONG = 2000;

export interface LiveSessionLogEvent {
  clientAt: string | null;
  event: LiveSessionEventName;
  level: (typeof LEVELS)[number];
  endpointId: string | null;
  errorType: string | null;
  errorMessage: string | null;
  detail: string | null;
}

export interface LiveSessionLogBatch {
  clientId: string;
  room: string;
  meetingHost: string | null;
  app: (typeof APPS)[number] | null;
  role: (typeof ROLES)[number] | null;
  userId: number | null;
  userName: string | null;
  pagePath: string | null;
  events: LiveSessionLogEvent[];
}

function str(value: unknown, max = SHORT) {
  return typeof value === 'string' && value ? value.slice(0, max) : null;
}

function pick<T extends string>(list: readonly T[], value: unknown) {
  return list.find((item) => item === value) ?? null;
}

function parseEvent(raw: unknown): LiveSessionLogEvent | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const e = raw as Record<string, unknown>;
  const event = pick(LIVE_SESSION_EVENTS, e.event);
  if (!event) return null;
  return {
    clientAt: str(e.at, 40),
    event,
    level: pick(LEVELS, e.level) ?? 'info',
    endpointId: str(e.endpointId, 64),
    errorType: str(e.errorType),
    errorMessage: str(e.errorMessage, LONG),
    detail: str(e.detail, LONG),
  };
}

export function parseLiveSessionLog(raw: unknown): LiveSessionLogBatch | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const b = raw as Record<string, unknown>;
  const clientId = str(b.clientId, 64);
  const room = str(b.room);
  if (!clientId || !room || !Array.isArray(b.events)) return null;

  const events = b.events
    .slice(0, MAX_EVENTS)
    .map(parseEvent)
    .filter((e): e is LiveSessionLogEvent => e !== null);
  if (events.length === 0) return null;

  return {
    clientId,
    room,
    meetingHost: str(b.meetingHost),
    app: pick(APPS, b.app),
    role: pick(ROLES, b.role),
    userId:
      typeof b.userId === 'number' && Number.isInteger(b.userId)
        ? b.userId
        : null,
    userName: str(b.userName, 50),
    pagePath: str(b.pagePath),
    events,
  };
}

/**
 * 같은 출처이거나 멘토 앱 출처만 받는다. 남용 방어의 본체는 Vercel Firewall 이고 이건 1차 차단이다.
 * 프록시 뒤에서는 request.url 이 내부 주소라 Host 헤더로 비교한다.
 */
export function isAllowedOrigin(
  origin: string | null,
  host: string | null,
  mentorUrl: string | undefined,
) {
  if (!origin) return false;
  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  if (host && originUrl.host === host) return true;
  if (!mentorUrl) return false;
  try {
    return originUrl.origin === new URL(mentorUrl).origin;
  } catch {
    return false;
  }
}
