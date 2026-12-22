import type { Client } from '@libsql/client';
import { decrypt, encrypt } from '@/lib/secret';
import type { ShlinkConfig } from './shlink';

const KEY = 'shlink';

export async function readConfig(
  db: Client,
  secret: string,
): Promise<ShlinkConfig> {
  const { rows } = await db.execute({
    sql: 'SELECT value FROM app_settings WHERE key = ?',
    args: [KEY],
  });
  if (!rows[0]) return { baseUrl: '', apiKey: '' };
  const { baseUrl, apiKey } = JSON.parse(String(rows[0].value));
  return { baseUrl, apiKey: decrypt(apiKey, secret) };
}

export async function writeConfig(
  db: Client,
  config: ShlinkConfig,
  secret: string,
) {
  await db.execute({
    sql: `INSERT INTO app_settings (key, value) VALUES (?, ?)
          ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    args: [
      KEY,
      JSON.stringify({
        baseUrl: config.baseUrl,
        apiKey: encrypt(config.apiKey, secret),
      }),
    ],
  });
}

export async function clearConfig(db: Client) {
  await db.execute({
    sql: 'DELETE FROM app_settings WHERE key = ?',
    args: [KEY],
  });
}
