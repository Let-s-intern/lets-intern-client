import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSessionLogger, setLiveSessionLogIdentity } from './sessionLog';

const IDENTITY = {
  endpoint: 'https://www.letscareer.co.kr/api/live-session/log',
  app: 'mentor' as const,
  role: 'MENTOR' as const,
  userId: 3,
  userName: '멘토',
};

function sentBodies(fetchMock: ReturnType<typeof vi.fn>) {
  return fetchMock.mock.calls.map(([, init]) =>
    JSON.parse((init as RequestInit).body as string),
  );
}

describe('createSessionLogger', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    setLiveSessionLogIdentity(null);
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('이벤트를 5초 모아 방·사용자 정보와 함께 no-cors keepalive 로 보낸다', () => {
    setLiveSessionLogIdentity(IDENTITY);
    const logger = createSessionLogger(
      () => 'https://jitsi-meet.letscareer.co.kr/qp6ynf3_3qqj',
    );
    const detach = logger.attach();

    logger.log('open');
    logger.setEndpointId('ab12');
    logger.log('mic_error', {
      level: 'error',
      errorType: 'gum.permission_denied',
      errorMessage: 'Permission denied',
      detail: { type: 'gum.permission_denied' },
    });
    expect(fetchMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(5_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(IDENTITY.endpoint);
    expect(init).toMatchObject({
      method: 'POST',
      keepalive: true,
      mode: 'no-cors',
    });

    const [body] = sentBodies(fetchMock);
    expect(body).toMatchObject({
      clientId: logger.clientId,
      room: 'qp6ynf3_3qqj',
      meetingHost: 'jitsi-meet.letscareer.co.kr',
      app: 'mentor',
      role: 'MENTOR',
      userId: 3,
      userName: '멘토',
    });
    expect(body.events).toHaveLength(2);
    expect(body.events[0]).toMatchObject({
      event: 'open',
      level: 'info',
      endpointId: null,
    });
    expect(body.events[1]).toMatchObject({
      event: 'mic_error',
      level: 'error',
      endpointId: 'ab12',
      errorType: 'gum.permission_denied',
      errorMessage: 'Permission denied',
      detail: '{"type":"gum.permission_denied"}',
    });
    detach();
  });

  it('식별 전 이벤트는 모아 두었다가 식별이 들어오면 보낸다', () => {
    const logger = createSessionLogger(() => 'https://h.example/room');
    const detach = logger.attach();
    logger.log('open');
    vi.advanceTimersByTime(5_000);
    expect(fetchMock).not.toHaveBeenCalled();

    setLiveSessionLogIdentity(IDENTITY);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sentBodies(fetchMock)[0].events[0].event).toBe('open');
    detach();
  });

  it('구독을 끊을 때 남은 큐를 바로 보낸다', () => {
    setLiveSessionLogIdentity(IDENTITY);
    const logger = createSessionLogger(() => 'https://h.example/room');
    const detach = logger.attach();
    logger.log('close');
    detach();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('fetch 가 실패해도 예외를 던지지 않는다', () => {
    fetchMock.mockImplementation(() => {
      throw new Error('offline');
    });
    setLiveSessionLogIdentity(IDENTITY);
    const logger = createSessionLogger(() => 'https://h.example/room');
    logger.log('open');
    expect(() => logger.flush()).not.toThrow();
  });
});
