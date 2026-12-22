import { createClient } from '@libsql/client';
import { describe, expect, it, vi } from 'vitest';
import { migrate } from '@/lib/db';
import { clearConfig, readConfig, writeConfig } from './config';
import { checkConfig, shorten } from './shlink';

const config = { baseUrl: 'https://s.example.com', apiKey: 'key-1234' };
const reply = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json(body, { status }));

describe('shorten', () => {
  it('키를 헤더로 보내고 짧은 주소를 돌려준다', async () => {
    const request = reply({ shortUrl: 'https://s.example.com/abc' });
    const result = await shorten(
      'https://a.com/x',
      ['렛츠커리어, 공식', 'lets', 'lets', '', '단일 링크'],
      config,
      request,
    );
    expect(result).toEqual({ shortUrl: 'https://s.example.com/abc' });
    const [url, init] = request.mock.calls[0];
    expect(url).toBe('https://s.example.com/rest/v3/short-urls');
    expect(init?.headers).toMatchObject({ 'X-Api-Key': 'key-1234' });
    expect(JSON.parse(String(init?.body))).toMatchObject({
      longUrl: 'https://a.com/x',
      findIfExists: true,
      tags: ['bio', '렛츠커리어 공식', 'lets', '단일 링크'],
    });
  });
  it('연결 전이거나 이미 짧은 주소면 서버를 부르지 않는다', async () => {
    const request = reply({});
    const empty = { baseUrl: '', apiKey: '' };
    expect(await shorten('https://a.com', [], empty, request)).toMatchObject({
      message: expect.stringContaining('개발자 설정'),
    });
    expect(
      await shorten('https://s.example.com/abc', [], config, request),
    ).toMatchObject({ status: 400 });
    expect(request).not.toHaveBeenCalled();
  });
  it('키가 틀리거나 서버가 실패하면 안내를 돌려준다', async () => {
    expect(
      await shorten('https://a.com', [], config, reply({}, 401)),
    ).toMatchObject({ message: expect.stringContaining('API 키') });
    const broken = vi.fn<typeof fetch>().mockRejectedValue(new Error('x'));
    expect(await shorten('https://a.com', [], config, broken)).toMatchObject({
      status: 502,
    });
  });
});

describe('설정', () => {
  it('연결을 확인한다', async () => {
    expect(await checkConfig(config, reply({ shortUrls: {} }))).toBeNull();
    expect(await checkConfig(config, reply({}, 401))).toMatchObject({
      message: expect.stringContaining('API 키'),
    });
    expect(await checkConfig(config, reply({}))).not.toBeNull();
  });
  it('키를 암호화해 저장하고, 서명 키가 다르면 읽지 못한다', async () => {
    const db = createClient({ url: ':memory:' });
    await migrate(db);
    await writeConfig(db, config, 'secret');
    const { rows } = await db.execute('SELECT value FROM app_settings');
    expect(String(rows[0].value)).not.toContain('key-1234');
    expect(await readConfig(db, 'secret')).toEqual(config);
    expect((await readConfig(db, 'other')).apiKey).toBe('');
    await clearConfig(db);
    expect((await readConfig(db, 'secret')).baseUrl).toBe('');
  });
});
