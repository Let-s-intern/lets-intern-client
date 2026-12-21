import 'server-only';

import { Client, createClient } from '@libsql/client/web';

import { LiveSessionLogBatch } from './parse';

const DATABASE_URL = process.env.JITSI_LOG_TURSO_DATABASE_URL;
const AUTH_TOKEN = process.env.JITSI_LOG_TURSO_AUTH_TOKEN;

/**
 * 라이브 세션(Jitsi 회의) 로그. AI 검색 로그와 다른 DB 를 쓴다.
 *
 * - live_session_events: 브라우저(웹=멘티, 멘토 앱=멘토)의 JitsiEmbed 가 보낸 이벤트 한 건이 한 줄.
 *   client_id 는 회의 창 하나(마운트 1회), room 은 Jitsi 방 이름이라 멘토·멘티가 같은 값을 갖는다.
 * - live_session_network: Jitsi 서버 수집기가 JVB 통계로 넣는 참가자별 핑·손실·전송속도.
 *   endpoint_id 가 브라우저 이벤트의 endpoint_id(회의 참가자 id)와 같다.
 *
 * 볼 때는 뷰를 쓴다. 뷰의 *_kst 열은 KST, 원본 created_at 은 UTC ISO 문자열이다.
 * - live_session_rooms_view: 방마다 멘토·멘티 짝, 각자 입장 시각, 핑, 오류 수
 * - live_session_participants_view: 회의 창마다 입장·퇴장·마지막 신호, 네트워크, 마지막 오류
 * - live_session_active_view: 지금 회의 중인 사람 (90초 안에 신호가 있고 나가지 않음)
 * - live_session_errors_view: 경고·오류 이벤트
 *
 * 30일 지난 행은 인스턴스가 스키마를 준비할 때 지운다.
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS live_session_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    client_at TEXT,
    client_id TEXT NOT NULL,
    room TEXT NOT NULL,
    meeting_host TEXT,
    app TEXT,
    role TEXT,
    user_id INTEGER,
    user_name TEXT,
    endpoint_id TEXT,
    event TEXT NOT NULL,
    level TEXT NOT NULL,
    error_type TEXT,
    error_message TEXT,
    detail TEXT,
    user_agent TEXT,
    page_path TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS live_session_events_created_at ON live_session_events (created_at)`,
  `CREATE INDEX IF NOT EXISTS live_session_events_client ON live_session_events (client_id, id)`,
  `CREATE INDEX IF NOT EXISTS live_session_events_room ON live_session_events (room, created_at)`,
  `CREATE TABLE IF NOT EXISTS live_session_network (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    room TEXT,
    endpoint_id TEXT NOT NULL,
    rtt_ms REAL,
    jitter_ms REAL,
    packet_loss_up REAL,
    packet_loss_down REAL,
    bitrate_up_kbps REAL,
    bitrate_down_kbps REAL,
    transport TEXT,
    detail TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS live_session_network_endpoint ON live_session_network (endpoint_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS live_session_network_created_at ON live_session_network (created_at)`,
  `CREATE VIEW IF NOT EXISTS live_session_participants_view AS
  WITH p AS (
    SELECT
      client_id,
      MAX(room) AS room,
      MAX(app) AS app,
      MAX(role) AS role,
      MAX(user_id) AS user_id,
      MAX(user_name) AS user_name,
      MAX(endpoint_id) AS endpoint_id,
      MAX(meeting_host) AS meeting_host,
      MAX(user_agent) AS user_agent,
      MIN(created_at) AS opened_at,
      MIN(CASE WHEN event = 'joined' THEN created_at END) AS joined_at,
      MAX(CASE WHEN event IN ('left', 'close', 'page_hide') THEN created_at END) AS left_at,
      MAX(created_at) AS last_seen_at,
      SUM(level = 'error') AS error_count,
      SUM(level = 'warn') AS warn_count,
      MAX(event = 'mic_error') AS mic_error,
      MAX(event = 'camera_error') AS camera_error
    FROM live_session_events
    GROUP BY client_id
  ),
  net AS (
    SELECT
      endpoint_id,
      COUNT(*) AS samples,
      ROUND(AVG(rtt_ms)) AS avg_rtt_ms,
      MAX(rtt_ms) AS max_rtt_ms,
      ROUND(AVG(packet_loss_up), 2) AS avg_loss_up,
      ROUND(AVG(packet_loss_down), 2) AS avg_loss_down,
      MAX(transport) AS transport
    FROM live_session_network
    GROUP BY endpoint_id
  )
  SELECT
    p.room,
    p.role,
    p.user_id,
    p.user_name,
    p.app,
    datetime(p.opened_at, '+9 hours') AS opened_at_kst,
    datetime(p.joined_at, '+9 hours') AS joined_at_kst,
    datetime(p.left_at, '+9 hours') AS left_at_kst,
    datetime(p.last_seen_at, '+9 hours') AS last_seen_kst,
    (SELECT x.event FROM live_session_events x
      WHERE x.client_id = p.client_id ORDER BY x.id DESC LIMIT 1) AS last_event,
    p.error_count,
    p.warn_count,
    p.mic_error,
    p.camera_error,
    (SELECT x.event || ' ' || COALESCE(x.error_type, '') || ' ' || COALESCE(x.error_message, '')
      FROM live_session_events x
      WHERE x.client_id = p.client_id AND x.level = 'error'
      ORDER BY x.id DESC LIMIT 1) AS last_error,
    net.avg_rtt_ms,
    net.max_rtt_ms,
    net.avg_loss_up,
    net.avg_loss_down,
    net.transport,
    net.samples AS network_samples,
    p.endpoint_id,
    p.meeting_host,
    p.user_agent,
    p.client_id,
    p.last_seen_at
  FROM p
  LEFT JOIN net ON net.endpoint_id = p.endpoint_id`,
  `CREATE VIEW IF NOT EXISTS live_session_rooms_view AS
  SELECT
    room,
    MAX(CASE WHEN role = 'MENTOR' THEN user_name END) AS mentor_name,
    MAX(CASE WHEN role = 'MENTOR' THEN user_id END) AS mentor_user_id,
    MIN(CASE WHEN role = 'MENTOR' THEN joined_at_kst END) AS mentor_joined_at_kst,
    MAX(CASE WHEN role = 'MENTOR' THEN avg_rtt_ms END) AS mentor_avg_rtt_ms,
    SUM(CASE WHEN role = 'MENTOR' THEN error_count ELSE 0 END) AS mentor_errors,
    MAX(CASE WHEN role = 'MENTEE' THEN user_name END) AS mentee_name,
    MAX(CASE WHEN role = 'MENTEE' THEN user_id END) AS mentee_user_id,
    MIN(CASE WHEN role = 'MENTEE' THEN joined_at_kst END) AS mentee_joined_at_kst,
    MAX(CASE WHEN role = 'MENTEE' THEN avg_rtt_ms END) AS mentee_avg_rtt_ms,
    SUM(CASE WHEN role = 'MENTEE' THEN error_count ELSE 0 END) AS mentee_errors,
    MAX(mic_error) AS any_mic_error,
    COUNT(*) AS connections,
    MIN(opened_at_kst) AS first_opened_at_kst,
    MAX(last_seen_kst) AS last_seen_kst
  FROM live_session_participants_view
  GROUP BY room`,
  `CREATE VIEW IF NOT EXISTS live_session_active_view AS
  SELECT *
  FROM live_session_participants_view
  WHERE joined_at_kst IS NOT NULL
    AND last_event NOT IN ('left', 'close', 'page_hide')
    AND last_seen_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-90 seconds')`,
  `CREATE VIEW IF NOT EXISTS live_session_errors_view AS
  SELECT
    datetime(created_at, '+9 hours') AS at_kst,
    room,
    role,
    user_name,
    user_id,
    app,
    event,
    level,
    error_type,
    error_message,
    detail,
    endpoint_id,
    user_agent,
    client_id
  FROM live_session_events
  WHERE level IN ('warn', 'error')`,
  `DELETE FROM live_session_events WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')`,
  `DELETE FROM live_session_network WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')`,
];

let client: Client | null = null;
let schemaReady: Promise<unknown> | null = null;

async function getClient() {
  if (!DATABASE_URL || !AUTH_TOKEN) return null;
  client ??= createClient({ url: DATABASE_URL, authToken: AUTH_TOKEN });
  schemaReady ??= client.batch(SCHEMA, 'write').catch((error) => {
    schemaReady = null;
    throw error;
  });
  await schemaReady;
  return client;
}

/** 이벤트 묶음을 저장한다. 실패해도 회의에는 영향을 주지 않는다 */
export async function logLiveSessionEvents(
  batch: LiveSessionLogBatch,
  userAgent: string | null,
) {
  try {
    const db = await getClient();
    if (!db) return;
    await db.batch(
      batch.events.map((e) => ({
        sql: `INSERT INTO live_session_events (
          client_at, client_id, room, meeting_host, app, role, user_id, user_name,
          endpoint_id, event, level, error_type, error_message, detail, user_agent, page_path
        ) VALUES (${Array(16).fill('?').join(', ')})`,
        args: [
          e.clientAt,
          batch.clientId,
          batch.room,
          batch.meetingHost,
          batch.app,
          batch.role,
          batch.userId,
          batch.userName,
          e.endpointId,
          e.event,
          e.level,
          e.errorType,
          e.errorMessage,
          e.detail,
          userAgent,
          batch.pagePath,
        ],
      })),
      'write',
    );
  } catch (error) {
    console.error('[live-session] Turso 로그 저장 실패', error);
  }
}
