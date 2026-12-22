import { type Client, createClient } from '@libsql/client';
import { requireEnv } from './env';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    doc TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS files (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    body BLOB NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id TEXT NOT NULL,
    type TEXT NOT NULL,
    visitor TEXT NOT NULL,
    session TEXT NOT NULL,
    block_id TEXT,
    item TEXT,
    channel TEXT NOT NULL,
    country TEXT NOT NULL,
    city TEXT NOT NULL,
    device TEXT NOT NULL,
    returning_visit INTEGER NOT NULL DEFAULT 0,
    dwell INTEGER NOT NULL DEFAULT 0,
    ts INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS events_page_ts ON events (page_id, ts)`,
  `CREATE INDEX IF NOT EXISTS events_visitor ON events (page_id, visitor)`,
  `CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    page_id TEXT NOT NULL,
    block_id TEXT,
    kind TEXT NOT NULL,
    item TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    marketing INTEGER NOT NULL DEFAULT 0,
    reply TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS submissions_page ON submissions (page_id, kind, created_at)`,
  `CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS error_logs (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    path TEXT NOT NULL,
    message TEXT NOT NULL,
    stack TEXT NOT NULL,
    count INTEGER NOT NULL,
    last_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_hits (bucket TEXT NOT NULL, ts INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS rate_hits_bucket ON rate_hits (bucket, ts)`,
];

export async function migrate(client: Client) {
  await client.batch(SCHEMA, 'write');
}

let ready: Promise<Client> | null = null;

/** 프로세스마다 한 번 연결하고 테이블을 보장한다. 실패하면 다음 요청에서 다시 시도한다. */
export function getDb(): Promise<Client> {
  ready ??= (async () => {
    const client = createClient({
      url: requireEnv('TURSO_DATABASE_URL'),
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
    await migrate(client);
    return client;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}
