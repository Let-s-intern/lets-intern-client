import 'server-only';

const LOG_FIELD_MAX_LENGTH = 200;

/**
 * 다른 사이트·스크립트에서의 직접 호출을 막는다. 남용 방어의 본체는 Vercel Firewall 의 경로별 rate limit 이다.
 * 프록시(Coolify Traefik) 뒤에서는 request.url 이 내부 주소라 Host 헤더로 비교한다
 */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  return !!origin && !!host && new URL(origin).host === host;
}

/** 클라이언트가 보낸 로그용 문자열은 길이를 자른다 */
export function toLogString(value: unknown) {
  return typeof value === 'string' && value
    ? value.slice(0, LOG_FIELD_MAX_LENGTH)
    : null;
}

export function getUserAgent(request: Request) {
  return toLogString(request.headers.get('user-agent'));
}
