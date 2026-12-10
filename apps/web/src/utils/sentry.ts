import type * as Sentry from '@sentry/nextjs';
import type { ApiError } from '@letscareer/api';

/**
 * Sentry 이벤트 태그를 webhook에서 사용할 수 있는 형식으로 정규화합니다.
 * @param tags - Sentry 이벤트의 tags 객체
 * @returns 정규화된 태그 객체 또는 undefined
 */
export function normalizeSentryTags(
  tags: Sentry.Event['tags'],
): Record<string, string | number | boolean | null | undefined> | undefined {
  if (!tags) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(tags).map(([key, value]) => [
      key,
      value?.toString() ?? null,
    ]),
  ) as Record<string, string | number | boolean | null | undefined>;
}

/**
 * 다양한 에러 객체 shape에서 HTTP status를 정규화 추출.
 * - ApiError (packages/api): `err.status`
 * - 커스텀 client(utils/client.ts): `err.status`
 * - axios: `err.response.status`
 * - native fetch + plain Error throw: status 미보존 (undefined 반환)
 */
export function extractHttpStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const e = err as Partial<ApiError> & { response?: { status?: unknown } };
  if (typeof e.status === 'number') return e.status;
  if (typeof e.response?.status === 'number') return e.response.status;
  return undefined;
}

/** 업무상 정상 응답이라 Sentry 이슈로 올리지 않는 HTTP status. 404 없음, 409 중복. */
const EXPECTED_HTTP_STATUSES = [404, 409];

/**
 * 버그가 아니라 업무상 정상 응답인 API 에러인지 판정합니다.
 * (삭제된 프로그램 조회, 가입 안 된 이메일 로그인, 이미 신청한 자료집 등)
 */
export function isExpectedHttpError(err: unknown): boolean {
  const status = extractHttpStatus(err);
  return status !== undefined && EXPECTED_HTTP_STATUSES.includes(status);
}

/**
 * 스택에 우리 번들(`/_next/`) 프레임이 하나도 없는 이벤트인지 판정합니다.
 * 브라우저 확장·인앱 브라우저·자동화 도구가 페이지에 주입한 스크립트의 에러로,
 * 우리가 고칠 수 없다. 스택이 없는 이벤트는 판단하지 않는다(false).
 */
export function isForeignScriptEvent(event: Sentry.Event): boolean {
  const frames =
    event.exception?.values?.flatMap((v) => v.stacktrace?.frames ?? []) ?? [];
  if (frames.length === 0) return false;
  return !frames.some((frame) => frame.filename?.includes('/_next/'));
}

/**
 * 에러를 노이즈 카테고리로 분류합니다.
 * - 'translator': Google 번역기/브라우저 번역 확장이 유발하는 DOM 충돌 에러
 * - 'wallet': MetaMask/Web3 지갑 확장 에러
 * - 'stale-deploy': 배포 직후 stale chunk 로딩 실패 에러
 * - 'webview-bridge': 인앱 브라우저가 주입한 네이티브 통신 스크립트 에러
 * - null: 노이즈가 아닌 실제 에러
 */
export function classifyNoise(
  error: Error,
): 'translator' | 'wallet' | 'stale-deploy' | 'webview-bridge' | null {
  const message = error.message.toLowerCase();
  const name = error.name.toLowerCase();

  // 번역기 DOM 충돌 (Google Translate 등이 DOM 노드를 제거해서 발생)
  if (
    name === 'typeerror' &&
    (message.includes('parentnode') ||
      message.includes('removechild') ||
      message.includes('insertbefore') ||
      message.includes('nextsibling') ||
      message.includes('previoussibling'))
  ) {
    return 'translator';
  }

  // MetaMask/Web3 지갑 확장 에러
  if (
    message.includes('metamask') ||
    message.includes('web3') ||
    message.includes('ethereum') ||
    message.includes('wallet')
  ) {
    return 'wallet';
  }

  // Stale chunk (배포 직후 오래된 JS 청크를 로드하지 못하는 에러)
  if (
    name === 'chunkloaderror' ||
    message.includes('failed to load chunk') ||
    message.includes('loading chunk') ||
    message.includes('chunkloaderror')
  ) {
    return 'stale-deploy';
  }

  // 인앱 브라우저(카카오톡·인스타그램 등)가 페이지에 주입하는 네이티브 통신
  // 스크립트가 자기 앱 밖에서 실행되며 내는 에러.
  //
  //   TypeError: undefined is not an object (evaluating 'window.webkit.messageHandlers')
  //     at sendDataToNative (app:///library/46/...)
  //
  // `webkit.messageHandlers`(iOS WKWebView)·`ReactNativeWebView` 는 웹뷰 브리지
  // 전용 전역이라 우리 코드에는 등장하지 않는다. 남의 앱 코드라 고칠 수단이 없어
  // 격리만 한다. 식별자 자체로만 판정해 실제 에러를 잘못 묻지 않게 한다.
  if (
    message.includes('messagehandlers') ||
    message.includes('reactnativewebview')
  ) {
    return 'webview-bridge';
  }

  return null;
}

/**
 * Webhook으로 전송하기 전에 에러를 필터링합니다.
 * 불필요한 노이즈 에러(React Fast Refresh, Manifest, 네트워크 에러 등)를 제외합니다.
 * 번역기/MetaMask/stale chunk는 drop 하지 않고 noise 태그로 격리합니다 (classifyNoise 활용).
 * @param error - 에러 객체
 * @param url - 에러가 발생한 URL (선택사항)
 * @param userAgent - 요청의 User-Agent (선택사항). 봇/크롤러로 식별되면 필터링.
 * @returns true면 필터링 (전송하지 않음), false면 전송
 */
export function shouldFilterError(
  error: Error,
  url?: string,
  userAgent?: string,
): boolean {
  const message = error.message.toLowerCase();
  const name = error.name.toLowerCase();
  const stack = error.stack?.toLowerCase() || '';
  const urlLower = url?.toLowerCase() || '';
  const uaLower = userAgent?.toLowerCase() || '';

  // 봇/크롤러 트래픽 (사용자 영향 0이므로 Slack 알림 가치 없음).
  // Slack/Twitter/Facebook/Discord/LinkedIn은 링크 미리보기(unfurl) 봇,
  // KakaoTalk/네이버는 한국 메신저·검색 크롤러, Googlebot/Bingbot은 검색 색인.
  // Sentry 대시보드에는 이벤트가 그대로 남아 통계는 보존됨.
  if (
    uaLower.includes('slackbot') ||
    uaLower.includes('twitterbot') ||
    uaLower.includes('facebookexternalhit') ||
    uaLower.includes('discordbot') ||
    uaLower.includes('linkedinbot') ||
    uaLower.includes('kakaotalk-scrap') ||
    uaLower.includes('googlebot') ||
    uaLower.includes('bingbot') ||
    uaLower.includes('yeti') ||
    uaLower.includes('daumoa') ||
    uaLower.includes('crawler') ||
    uaLower.includes('spider') ||
    uaLower.includes('bot/')
  ) {
    return true;
  }

  // React Fast Refresh 에러
  if (
    message.includes('fast refresh') ||
    message.includes('react refresh') ||
    stack.includes('fast refresh') ||
    stack.includes('react refresh')
  ) {
    return true;
  }

  // Manifest, favicon, service worker 관련 에러
  if (
    urlLower.includes('manifest') ||
    urlLower.includes('favicon') ||
    urlLower.includes('service-worker') ||
    urlLower.includes('sw.js') ||
    message.includes('manifest') ||
    message.includes('favicon')
  ) {
    return true;
  }

  // 네트워크 에러 (CORS, NetworkError, Failed to fetch, timeout 등)
  if (
    name.includes('networkerror') ||
    message.includes('failed to fetch') ||
    message.includes('network error') ||
    message.includes('networkerror') ||
    message.includes('cors') ||
    message.includes('cross-origin') ||
    message.includes('timeout') ||
    message.includes('econnrefused') ||
    message.includes('econnreset') ||
    message.includes('enotfound') ||
    message.includes('eai_again') ||
    (name === 'typeerror' &&
      (message.includes('fetch') ||
        message.includes('network') ||
        message.includes('cors'))) ||
    stack.includes('fetch') ||
    stack.includes('xmlhttprequest')
  ) {
    return true;
  }

  // Chrome Extension, Firefox Extension 에러
  if (
    urlLower.startsWith('chrome-extension://') ||
    urlLower.startsWith('moz-extension://') ||
    urlLower.startsWith('safari-extension://') ||
    stack.includes('chrome-extension://') ||
    stack.includes('moz-extension://')
  ) {
    return true;
  }

  // ResizeObserver 에러 (일부 - 너무 많은 경우만)
  if (
    name.includes('resizeobserver') ||
    (message.includes('resizeobserver') &&
      message.includes('loop limit exceeded'))
  ) {
    return true;
  }

  // Script error (크로스 오리진 에러로 인한 일반적인 에러)
  if (message === 'script error' || message === 'script error.') {
    return true;
  }

  // 기타 노이즈 에러
  // - Non-Error promise rejection captured
  if (
    message.includes('non-error promise rejection') ||
    message.includes('unhandled promise rejection')
  ) {
    return true;
  }

  return false;
}
