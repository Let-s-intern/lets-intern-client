import { isAllowedOrigin, parseLiveSessionLog } from './parse';

const base = {
  clientId: 'c1',
  room: 'qp6ynf3_3qqj',
  meetingHost: 'jitsi-meet.letscareer.co.kr',
  app: 'web',
  role: 'MENTEE',
  userId: 7,
  userName: '홍길동',
  pagePath: '/mypage',
};

describe('parseLiveSessionLog', () => {
  it('아는 이벤트만 남기고 오류 종류·내용을 보존한다', () => {
    const batch = parseLiveSessionLog({
      ...base,
      events: [
        {
          event: 'mic_error',
          level: 'error',
          errorType: 'gum.permission_denied',
          errorMessage: 'Permission denied',
          detail: '{"type":"gum.permission_denied"}',
          at: '2026-12-21T02:56:00.000Z',
        },
        { event: 'unknown_event' },
        { event: 'heartbeat', level: 'bogus' },
      ],
    });
    expect(batch?.events).toEqual([
      {
        clientAt: '2026-12-21T02:56:00.000Z',
        event: 'mic_error',
        level: 'error',
        endpointId: null,
        errorType: 'gum.permission_denied',
        errorMessage: 'Permission denied',
        detail: '{"type":"gum.permission_denied"}',
      },
      {
        clientAt: null,
        event: 'heartbeat',
        level: 'info',
        endpointId: null,
        errorType: null,
        errorMessage: null,
        detail: null,
      },
    ]);
    expect(batch?.role).toBe('MENTEE');
    expect(batch?.userId).toBe(7);
  });

  it('client id·room 이 없거나 남는 이벤트가 없으면 버린다', () => {
    expect(
      parseLiveSessionLog({
        ...base,
        clientId: '',
        events: [{ event: 'open' }],
      }),
    ).toBeNull();
    expect(
      parseLiveSessionLog({
        ...base,
        room: undefined,
        events: [{ event: 'open' }],
      }),
    ).toBeNull();
    expect(
      parseLiveSessionLog({ ...base, events: [{ event: 'nope' }] }),
    ).toBeNull();
    expect(parseLiveSessionLog('x')).toBeNull();
  });

  it('모르는 role·app 은 null, 이벤트는 50개까지만 받는다', () => {
    const batch = parseLiveSessionLog({
      ...base,
      role: 'ADMIN',
      app: 'admin',
      userId: 1.5,
      events: Array.from({ length: 80 }, () => ({ event: 'heartbeat' })),
    });
    expect(batch?.role).toBeNull();
    expect(batch?.app).toBeNull();
    expect(batch?.userId).toBeNull();
    expect(batch?.events).toHaveLength(50);
  });
});

describe('isAllowedOrigin', () => {
  const mentor = 'https://mentor.letscareer.co.kr';
  it('같은 출처와 멘토 앱 출처만 허용한다', () => {
    expect(
      isAllowedOrigin(
        'https://www.letscareer.co.kr',
        'www.letscareer.co.kr',
        mentor,
      ),
    ).toBe(true);
    expect(
      isAllowedOrigin(
        'https://mentor.letscareer.co.kr',
        'www.letscareer.co.kr',
        mentor,
      ),
    ).toBe(true);
    expect(
      isAllowedOrigin('https://evil.example', 'www.letscareer.co.kr', mentor),
    ).toBe(false);
    expect(isAllowedOrigin(null, 'www.letscareer.co.kr', mentor)).toBe(false);
    expect(isAllowedOrigin('not a url', 'www.letscareer.co.kr', mentor)).toBe(
      false,
    );
  });
});
