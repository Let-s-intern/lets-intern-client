import { http, HttpResponse } from 'msw';

import type { AiAccount } from '@/api/aiAccountSchema';

import { seedAiAccounts } from '../seed/aiAccount';

/**
 * AI 계정 화이트리스트 MSW 핸들러 (LC-3689).
 *
 * 등록·토글·삭제가 목록에 이어지도록 시드를 메모리에서 변경한다.
 * 서버 응답은 `SuccessResponse<T>` 라 본문이 `{ status, message, data }` 다.
 * 등록·수정·삭제 응답의 `data` 는 null 이다.
 *
 * 오류는 서버 `AiAccountErrorCode` 의 상태 코드를 따른다.
 *   없는 이메일 404, 이미 등록된 계정 409, 어드민이 아닌 계정 400.
 */

const PATH = '*/api/v2/admin/ai-accounts';

// 서버가 이메일로 찾을 수 있는 어드민 계정. 여기 없는 이메일은 404 다.
const knownAdminEmails: Record<string, number> = {
  'mcp@admin.com': 9001,
  'new-ai@admin.com': 9003,
};

let accounts: AiAccount[] = [...seedAiAccounts];
let nextId = Math.max(...seedAiAccounts.map((item) => item.id)) + 1;

/** 테스트가 서로의 변경을 물려받지 않게 되돌린다. */
export const resetAiAccounts = () => {
  accounts = [...seedAiAccounts];
  nextId = Math.max(...seedAiAccounts.map((item) => item.id)) + 1;
};

export const aiAccountHandlers = [
  http.get(PATH, () => HttpResponse.json({ data: accounts })),

  http.post(PATH, async ({ request }) => {
    const body = (await request.json()) as { email?: string; memo?: string };
    const email = body.email?.trim();

    if (!email) {
      return HttpResponse.json(
        { status: 400, message: '이메일은 필수입니다.' },
        { status: 400 },
      );
    }

    const userId = knownAdminEmails[email];
    if (!userId) {
      return HttpResponse.json(
        { status: 404, message: '해당 이메일의 사용자를 찾을 수 없습니다.' },
        { status: 404 },
      );
    }

    if (accounts.some((item) => item.userId === userId)) {
      return HttpResponse.json(
        { status: 409, message: '이미 등록된 AI 계정입니다.' },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    accounts = [
      ...accounts,
      {
        id: nextId++,
        userId,
        email,
        memo: body.memo ?? null,
        isActive: true,
        createDate: now,
        lastModifiedDate: now,
      },
    ];

    return HttpResponse.json({ data: null }, { status: 201 });
  }),

  http.patch(`${PATH}/:id`, async ({ params, request }) => {
    const id = Number(params.id);
    const body = (await request.json()) as {
      memo?: string;
      isActive?: boolean;
    };
    const target = accounts.find((item) => item.id === id);

    if (!target) {
      return HttpResponse.json(
        { status: 404, message: '존재하지 않는 AI 계정 항목입니다.' },
        { status: 404 },
      );
    }

    // 서버는 null 인 항목을 기존 값으로 유지한다.
    const updated = {
      ...target,
      memo: body.memo ?? target.memo,
      isActive: body.isActive ?? target.isActive,
    };
    accounts = accounts.map((item) => (item.id === id ? updated : item));

    return HttpResponse.json({ data: null });
  }),

  http.delete(`${PATH}/:id`, ({ params }) => {
    const id = Number(params.id);

    if (!accounts.some((item) => item.id === id)) {
      return HttpResponse.json(
        { status: 404, message: '존재하지 않는 AI 계정 항목입니다.' },
        { status: 404 },
      );
    }

    accounts = accounts.filter((item) => item.id !== id);

    return HttpResponse.json({ data: null });
  }),
];
