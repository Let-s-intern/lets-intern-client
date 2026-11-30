import type { AiAccount } from '@/api/aiAccountSchema';

/**
 * AI 계정 화이트리스트 목 시드 (LC-3689).
 *
 * 활성 한 행과 비활성 한 행을 둔다. 꺼진 행이 처음부터 있어야 비활성 모양을 토글하기 전에 볼 수 있다.
 */
export const seedAiAccounts: AiAccount[] = [
  {
    id: 1,
    userId: 9001,
    email: 'mcp@admin.com',
    memo: '챌린지 문의 AI 답변',
    isActive: true,
    createDate: '2026-11-30T10:00:00',
    lastModifiedDate: '2026-11-30T10:00:00',
  },
  {
    id: 2,
    userId: 9002,
    email: 'mcp-old@admin.com',
    memo: '이전 AI 계정',
    isActive: false,
    createDate: '2026-11-20T09:00:00',
    lastModifiedDate: '2026-11-28T18:00:00',
  },
];
