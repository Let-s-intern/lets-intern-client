import { vercelAdapter } from '@flags-sdk/vercel';
import { flag } from 'flags/next';

/**
 * 자유 템플릿 패스에서 하드코딩 섹션(히어로·혜택·후기·가격·최종 CTA 등) 노출 여부 (LC-3722).
 * 자유 템플릿이 아닌 패스에는 영향이 없다. 대시보드에 플래그가 없거나 자격 증명이 없으면
 * 어댑터가 던진 에러를 SDK 가 잡아 defaultValue(false) 로 떨어진다.
 */
export const allInOnePassLegacySections = flag<boolean>({
  key: 'all-in-one-pass-legacy-sections',
  description: '올인원 패스 자유 템플릿에서 기존 하드코딩 섹션 노출',
  adapter: vercelAdapter(),
  defaultValue: false,
});
