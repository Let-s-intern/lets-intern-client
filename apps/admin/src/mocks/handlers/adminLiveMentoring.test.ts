import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setupServer } from 'msw/node';

import { adminLiveMentoringSettingsSchema } from '@/api/live-mentoring/liveMentoringSchema';

import { adminLiveMentoringHandlers } from './adminLiveMentoring';

const BASE = 'http://localhost/api/v1/admin/live-mentoring/mentors';
const server = setupServer(...adminLiveMentoringHandlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

const send = (method: string, path: string, body?: unknown) =>
  fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const settings = {
  title: '이력서 첨삭',
  categories: ['RESUME'],
  durations: [30],
  thumbnail: null,
};

describe('어드민 대리 운영 목 (LC-3757)', () => {
  it('상품 없는 멘토의 설정은 상품 칸이 비어 스키마를 통과한다', async () => {
    const res = await send('GET', '/900/settings');
    const { data } = (await res.json()) as { data: unknown };
    const parsed = adminLiveMentoringSettingsSchema.parse(data);
    expect(parsed.liveMentoringId).toBeNull();
  });

  it('상품이 없으면 개설은 LIVE_MENTORING_NOT_FOUND, 저장 뒤에는 개설된다', async () => {
    const before = await send('POST', '/901/openings', settings);
    expect(before.status).toBe(404);

    const saved = await send('PUT', '/901/settings', settings);
    const { data } = (await saved.json()) as { data: unknown };
    expect(adminLiveMentoringSettingsSchema.parse(data).title).toBe(
      '이력서 첨삭',
    );

    const after = await send('POST', '/901/openings', settings);
    expect(after.status).toBe(200);
  });

  it('제목이 비면 저장을 400 으로 거절한다', async () => {
    const res = await send('PUT', '/902/settings', { ...settings, title: ' ' });
    expect(res.status).toBe(400);
  });

  it('슬롯 생성은 201, 삭제는 200 이다', async () => {
    const created = await send('POST', '/903/slots', [
      { startDate: '2026-12-20T10:00:00', endDate: '2026-12-20T10:30:00' },
    ]);
    expect(created.status).toBe(201);
    const deleted = await send('DELETE', '/903/slots', [1]);
    expect(deleted.status).toBe(200);
  });
});
