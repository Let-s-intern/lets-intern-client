/**
 * @jest-environment node
 */
import type { Client } from '@libsql/client';

import type { LiveSessionLogBatch } from './parse';

// Turso 대신 같은 SQLite 엔진의 메모리 DB 로 스키마·뷰·INSERT 가 실제로 돌아가는지 본다
let db: Client;
jest.mock('server-only', () => ({}));
jest.mock('@libsql/client/web', () => ({
  createClient: () => {
    db = jest.requireActual('@libsql/client').createClient({ url: ':memory:' });
    return db;
  },
}));

process.env.JITSI_LOG_TURSO_DATABASE_URL = 'libsql://test';
process.env.JITSI_LOG_TURSO_AUTH_TOKEN = 'test';

const { logLiveSessionEvents } =
  require('./log.server') as typeof import('./log.server');

function batch(
  over: Partial<LiveSessionLogBatch>,
  events: LiveSessionLogBatch['events'],
): LiveSessionLogBatch {
  return {
    clientId: 'c-mentee',
    room: 'room1',
    meetingHost: 'jitsi-meet.letscareer.co.kr',
    app: 'web',
    role: 'MENTEE',
    userId: 1,
    userName: '멘티',
    pagePath: '/mypage',
    events,
    ...over,
  };
}

function ev(
  event: LiveSessionLogBatch['events'][number]['event'],
  over: Partial<LiveSessionLogBatch['events'][number]> = {},
) {
  return {
    clientAt: null,
    event,
    level: 'info' as const,
    endpointId: null,
    errorType: null,
    errorMessage: null,
    detail: null,
    ...over,
  };
}

describe('logLiveSessionEvents', () => {
  it('이벤트를 저장하고 뷰가 멘토·멘티 짝과 오류를 보여 준다', async () => {
    await logLiveSessionEvents(
      batch({}, [
        ev('open'),
        ev('joined', { endpointId: 'aa11' }),
        ev('mic_error', {
          level: 'error',
          endpointId: 'aa11',
          errorType: 'gum.permission_denied',
          errorMessage: 'Permission denied',
        }),
        ev('heartbeat', { endpointId: 'aa11' }),
      ]),
      'Whale',
    );
    await logLiveSessionEvents(
      batch(
        {
          clientId: 'c-mentor',
          app: 'mentor',
          role: 'MENTOR',
          userId: 2,
          userName: '멘토',
        },
        [ev('open'), ev('joined', { endpointId: 'bb22' })],
      ),
      'Chrome',
    );
    await db.execute({
      sql: `INSERT INTO live_session_network (room, endpoint_id, rtt_ms, packet_loss_down, transport) VALUES (?, ?, ?, ?, ?)`,
      args: ['room1', 'aa11', 40, 0.5, 'udp'],
    });

    const room = (await db.execute(`SELECT * FROM live_session_rooms_view`))
      .rows[0];
    expect(room.mentor_name).toBe('멘토');
    expect(room.mentee_name).toBe('멘티');
    expect(room.mentee_avg_rtt_ms).toBe(40);
    expect(room.mentee_errors).toBe(1);
    expect(room.any_mic_error).toBe(1);
    expect(room.mentor_joined_at_kst).not.toBeNull();

    const active = await db.execute(
      `SELECT role FROM live_session_active_view ORDER BY role`,
    );
    expect(active.rows.map((r) => r.role)).toEqual(['MENTEE', 'MENTOR']);

    const errors = await db.execute(`SELECT * FROM live_session_errors_view`);
    expect(errors.rows).toHaveLength(1);
    expect(errors.rows[0].error_type).toBe('gum.permission_denied');
    expect(errors.rows[0].user_agent).toBe('Whale');

    const mentee = (
      await db.execute(
        `SELECT last_error, transport FROM live_session_participants_view WHERE role = 'MENTEE'`,
      )
    ).rows[0];
    expect(mentee.last_error).toContain('gum.permission_denied');
    expect(mentee.transport).toBe('udp');
  });

  it('나간 사람은 진행 중 목록에서 빠진다', async () => {
    await logLiveSessionEvents(
      batch({ clientId: 'c-mentee' }, [ev('left')]),
      null,
    );
    const active = await db.execute(
      `SELECT role FROM live_session_active_view`,
    );
    expect(active.rows.map((r) => r.role)).toEqual(['MENTOR']);
  });
});
