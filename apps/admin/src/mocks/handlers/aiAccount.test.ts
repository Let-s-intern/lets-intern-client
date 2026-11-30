import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { aiAccountListSchema } from '@/api/aiAccountSchema';

import { aiAccountHandlers, resetAiAccounts } from './aiAccount';

/**
 * 목이 서버 응답 모양(목록은 data 가 배열, 변경은 data 가 null)과 오류 상태 코드를 따르는지,
 * 등록·토글·삭제가 목록에 이어지는지 확인한다.
 */

const BASE = 'http://localhost/api/v2/admin/ai-accounts';
const server = setupServer(...aiAccountHandlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  resetAiAccounts();
});
afterAll(() => server.close());

const fetchList = async () => {
  const res = await fetch(BASE);
  const body = (await res.json()) as { data: unknown };
  return aiAccountListSchema.parse(body.data);
};

const create = (email: string, memo?: string) =>
  fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, memo }),
  });

describe('AI 계정 화이트리스트 목', () => {
  it('목록 응답이 스키마를 통과하고 꺼진 항목이 하나 있다', async () => {
    const list = await fetchList();

    expect(list.length).toBeGreaterThan(0);
    expect(list.some((item) => !item.isActive)).toBe(true);
  });

  it('이메일로 등록하면 목록에 활성 상태로 들어온다', async () => {
    const res = await create('new-ai@admin.com', '새 AI');

    expect(res.status).toBe(201);

    const added = (await fetchList()).find(
      (item) => item.email === 'new-ai@admin.com',
    );

    expect(added?.isActive).toBe(true);
    expect(added?.memo).toBe('새 AI');
  });

  it('없는 이메일은 404 로 거부한다', async () => {
    const before = await fetchList();
    const res = await create('nobody@admin.com');

    expect(res.status).toBe(404);
    expect(await fetchList()).toHaveLength(before.length);
  });

  it('이미 등록된 계정은 409 로 거부한다', async () => {
    const before = await fetchList();
    const res = await create(before[0].email);

    expect(res.status).toBe(409);
    expect(await fetchList()).toHaveLength(before.length);
  });

  it('토글은 그 항목의 활성 여부만 뒤집는다', async () => {
    const [target, ...others] = await fetchList();

    await fetch(`${BASE}/${target.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !target.isActive }),
    });

    const list = await fetchList();

    expect(list.find((item) => item.id === target.id)?.isActive).toBe(
      !target.isActive,
    );
    others.forEach((other) => {
      expect(list.find((item) => item.id === other.id)?.isActive).toBe(
        other.isActive,
      );
    });
  });

  it('삭제하면 목록에서 사라지고, 없는 항목은 404 다', async () => {
    const list = await fetchList();
    const res = await fetch(`${BASE}/${list[0].id}`, { method: 'DELETE' });

    expect(res.status).toBe(200);
    expect((await fetchList()).map((item) => item.id)).not.toContain(
      list[0].id,
    );

    const missing = await fetch(`${BASE}/9999`, { method: 'DELETE' });

    expect(missing.status).toBe(404);
  });
});
