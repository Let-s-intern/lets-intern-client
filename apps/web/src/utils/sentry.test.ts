import {
  classifyNoise,
  isExpectedHttpError,
  isForeignScriptEvent,
} from './sentry';

describe('classifyNoise — webview-bridge', () => {
  it('iOS WKWebView 브리지 접근 실패를 분류한다 (Safari 문구)', () => {
    // 실제로 관측된 형태. /library/46 이벤트 페이지, 인앱 브라우저 유입.
    expect(
      classifyNoise(
        new TypeError(
          "undefined is not an object (evaluating 'window.webkit.messageHandlers')",
        ),
      ),
    ).toBe('webview-bridge');
  });

  it('같은 원인의 Chromium 문구도 분류한다', () => {
    expect(
      classifyNoise(
        new TypeError(
          "Cannot read properties of undefined (reading 'messageHandlers')",
        ),
      ),
    ).toBe('webview-bridge');
  });

  it('React Native WebView 브리지도 분류한다', () => {
    expect(
      classifyNoise(new TypeError('window.ReactNativeWebView is undefined')),
    ).toBe('webview-bridge');
  });
});

describe('classifyNoise — 기존 분류 유지', () => {
  it('번역기 DOM 충돌', () => {
    expect(
      classifyNoise(
        new TypeError("Cannot read property 'removeChild' of null"),
      ),
    ).toBe('translator');
  });

  it('지갑 확장', () => {
    expect(classifyNoise(new Error('MetaMask: user rejected'))).toBe('wallet');
  });

  it('stale chunk', () => {
    const error = new Error('Loading chunk 42 failed');
    error.name = 'ChunkLoadError';
    expect(classifyNoise(error)).toBe('stale-deploy');
  });
});

describe('classifyNoise — 실제 에러는 묻지 않는다', () => {
  it('일반 TypeError 는 노이즈가 아니다', () => {
    expect(
      classifyNoise(
        new TypeError('Cannot read properties of undefined (reading title)'),
      ),
    ).toBeNull();
  });

  it('API 실패 메시지는 노이즈가 아니다', () => {
    expect(classifyNoise(new Error('블로그 조회에 실패했습니다.'))).toBeNull();
  });

  it('"message" 나 "handler" 가 들어간 것만으로는 분류하지 않는다', () => {
    expect(
      classifyNoise(new Error('handler failed to send message')),
    ).toBeNull();
  });
});

describe('isForeignScriptEvent', () => {
  const eventWithFrames = (filenames: string[]) => ({
    exception: {
      values: [
        { stacktrace: { frames: filenames.map((filename) => ({ filename })) } },
      ],
    },
  });

  it('우리 번들 프레임이 하나도 없으면 외부 스크립트다', () => {
    // 실제로 관측된 형태. /login, 사용자 3명, 나흘간 3,954건.
    expect(
      isForeignScriptEvent(
        eventWithFrames(['app:///executors/200.js', 'app:///executors/200.js']),
      ),
    ).toBe(true);
  });

  it('우리 번들 프레임이 하나라도 있으면 외부 스크립트가 아니다', () => {
    expect(
      isForeignScriptEvent(
        eventWithFrames([
          'app:///executors/200.js',
          'app:///_next/static/chunks/f750cb31143a89fe.js',
        ]),
      ),
    ).toBe(false);
  });

  it('정규화 전 절대 URL 형태의 우리 번들도 인식한다', () => {
    expect(
      isForeignScriptEvent(
        eventWithFrames([
          'https://www.letscareer.co.kr/_next/static/chunks/4bccc358.js',
        ]),
      ),
    ).toBe(false);
  });

  it('스택이 없는 이벤트는 판단하지 않는다', () => {
    expect(isForeignScriptEvent({})).toBe(false);
    expect(isForeignScriptEvent(eventWithFrames([]))).toBe(false);
  });
});

describe('isExpectedHttpError', () => {
  // `@letscareer/api` 는 import.meta 때문에 jest 에서 로드되지 않는다.
  // ApiError 와 같은 모양(Error + status)으로 대신한다.
  const apiError = (status: number) =>
    Object.assign(new Error('테스트'), { status });

  it('404·409 는 업무상 정상 응답이다', () => {
    expect(isExpectedHttpError(apiError(404))).toBe(true);
    expect(isExpectedHttpError(apiError(409))).toBe(true);
  });

  it('axios 에러의 response.status 도 본다', () => {
    expect(isExpectedHttpError({ response: { status: 409 } })).toBe(true);
  });

  it('그 밖의 status 와 status 없는 에러는 보고 대상이다', () => {
    expect(isExpectedHttpError(apiError(400))).toBe(false);
    expect(isExpectedHttpError(apiError(500))).toBe(false);
    expect(isExpectedHttpError(new Error('x'))).toBe(false);
  });
});
