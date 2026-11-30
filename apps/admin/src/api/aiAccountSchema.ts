import { z } from 'zod';

/**
 * AI 계정 화이트리스트 (LC-3689).
 *
 * 챌린지 1:1 문의에 AI(lets-cs-mcp)가 어드민 계정으로 답변을 남긴다. 여기에 등록된 활성 계정이
 * 답변을 저장하면 서버가 그 답변을 AI 답변으로 기록한다.
 *
 * 서버: `GET/POST/PATCH/DELETE /api/v2/admin/ai-accounts`
 * (`AiAccountV2AdminController`, `AiAccountResponseDto`)
 */

/** 목록 한 행. 서버 `AiAccountResponseDto` 와 같다. */
export const aiAccountSchema = z.object({
  id: z.number(),
  userId: z.number(),
  email: z.string(),
  memo: z.string().nullable().optional(),
  isActive: z.boolean(),
  createDate: z.string().nullable().optional(),
  lastModifiedDate: z.string().nullable().optional(),
});

export type AiAccount = z.infer<typeof aiAccountSchema>;

/** 응답 `data` 는 래퍼 없이 배열 그대로다(`SuccessResponse.ok(List<AiAccountResponseDto>)`). */
export const aiAccountListSchema = z.array(aiAccountSchema);

/** POST 바디 (`CreateAiAccountRequestDto`). 서버가 이메일로 사용자를 찾아 userId 로 저장한다. */
export type CreateAiAccountReq = {
  email: string;
  memo?: string;
};

/**
 * PATCH 바디 (`UpdateAiAccountRequestDto`). null 인 항목은 서버가 기존 값을 유지한다.
 * 화면이 쓰는 것은 활성 여부 변경뿐이다.
 */
export type UpdateAiAccountReq = {
  id: number;
  isActive: boolean;
};
