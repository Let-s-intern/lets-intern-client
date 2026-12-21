/**
 * 라이브 세션(Jitsi 회의) 로그 — 회의 창에서 일어난 일을 웹의 `/api/live-session/log` 로 보낸다.
 *
 * 앱이 `setLiveSessionLogIdentity` 로 보낼 곳과 사용자를 알려 줘야 보낸다. 알려 주기 전 이벤트는
 * 큐에 모아 두었다가 식별이 들어오면 함께 보낸다. 로그 실패는 회의에 영향을 주지 않는다.
 */

export type LiveSessionRole = 'MENTOR' | 'MENTEE';
export type LiveSessionLogLevel = 'info' | 'warn' | 'error';

export interface LiveSessionLogIdentity {
  /** 수집 API 절대·상대 URL. 멘토 앱은 웹 도메인의 절대 URL. */
  endpoint: string;
  app: 'web' | 'mentor';
  role: LiveSessionRole;
  userId: number | null;
  userName: string | null;
}

export interface LiveSessionLogFields {
  level?: LiveSessionLogLevel;
  errorType?: string | null;
  errorMessage?: string | null;
  /** 원본 payload 등. JSON 으로 바꿔 2000자까지 남긴다. */
  detail?: unknown;
}

interface QueuedEvent {
  at: string;
  event: string;
  level: LiveSessionLogLevel;
  endpointId: string | null;
  errorType: string | null;
  errorMessage: string | null;
  detail: string | null;
}

let identity: LiveSessionLogIdentity | null = null;
const identityListeners = new Set<() => void>();

/** 앱이 로그인 사용자를 알 때 호출한다. null 이면 보내지 않는다. */
export function setLiveSessionLogIdentity(next: LiveSessionLogIdentity | null) {
  identity = next;
  if (next) identityListeners.forEach((listener) => listener());
}

const FLUSH_DELAY_MS = 5_000;
const BATCH_SIZE = 50;
/** 회의 창 하나가 보낼 수 있는 최대 이벤트 수 — 루프 오류로 DB 가 넘치지 않게. */
const MAX_EVENTS_PER_SESSION = 1_000;
const MAX_TEXT = 2_000;

function toText(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string') return value.slice(0, MAX_TEXT);
  try {
    return JSON.stringify(value).slice(0, MAX_TEXT);
  } catch {
    return String(value).slice(0, MAX_TEXT);
  }
}

function randomId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function parseRoom(roomUrl: string) {
  try {
    const url = new URL(roomUrl);
    return {
      host: url.host,
      room: decodeURIComponent(url.pathname.replace(/^\//, '')),
    };
  } catch {
    return { host: null, room: roomUrl };
  }
}

export interface SessionLogger {
  clientId: string;
  log: (event: string, fields?: LiveSessionLogFields) => void;
  setEndpointId: (id: string | null) => void;
  /** 큐를 바로 보낸다. 창을 닫을 때도 keepalive 로 전달된다. */
  flush: () => void;
  /** 식별이 나중에 들어와도 보내도록 구독한다. 반환 함수는 남은 큐를 보내고 구독을 끊는다. */
  attach: () => () => void;
}

/** 회의 창 하나(마운트 1회)의 로거. roomUrl 은 failover 로 바뀔 수 있어 함수로 받는다. */
export function createSessionLogger(getRoomUrl: () => string): SessionLogger {
  const clientId = randomId();
  let queue: QueuedEvent[] = [];
  let accepted = 0;
  let endpointId: string | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const send = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const id = identity;
    if (!id || queue.length === 0) return;
    const { host, room } = parseRoom(getRoomUrl());
    while (queue.length > 0) {
      const events = queue.slice(0, BATCH_SIZE);
      queue = queue.slice(BATCH_SIZE);
      const body = JSON.stringify({
        clientId,
        room,
        meetingHost: host,
        app: id.app,
        role: id.role,
        userId: id.userId,
        userName: id.userName,
        pagePath:
          typeof window !== 'undefined' ? window.location.pathname : null,
        events,
      });
      try {
        // 멘토 앱은 다른 출처라 preflight 가 없는 text/plain + no-cors 로 보낸다
        void fetch(id.endpoint, {
          method: 'POST',
          body,
          keepalive: true,
          mode: 'no-cors',
        }).catch(() => undefined);
      } catch {
        // 로그 실패는 무시한다
      }
    }
  };

  return {
    clientId,
    log(event, fields = {}) {
      if (accepted >= MAX_EVENTS_PER_SESSION) return;
      accepted += 1;
      queue.push({
        at: new Date().toISOString(),
        event,
        level: fields.level ?? 'info',
        endpointId,
        errorType: toText(fields.errorType)?.slice(0, 200) ?? null,
        errorMessage: toText(fields.errorMessage),
        detail: toText(fields.detail),
      });
      if (queue.length >= BATCH_SIZE) send();
      else timer ??= setTimeout(send, FLUSH_DELAY_MS);
    },
    setEndpointId(id) {
      endpointId = id;
    },
    flush: send,
    attach() {
      identityListeners.add(send);
      return () => {
        send();
        identityListeners.delete(send);
      };
    },
  };
}
