import { describe, expect, it } from 'vitest';

import {
  FORM_PROGRAM_TYPES,
  getProgramTypeLabel,
} from './passCertificationConst';

describe('합격 인증 참여 프로그램', () => {
  it('1:1 LIVE 멘토링은 PM 챌린지 뒤, 기타 앞에 노출된다', () => {
    expect(FORM_PROGRAM_TYPES.slice(-3)).toEqual([
      'PM_DOCUMENT_CHALLENGE',
      'LIVE_MENTORING',
      'ETC',
    ]);
  });

  it('LIVE_MENTORING 라벨은 1:1 LIVE 멘토링이다', () => {
    expect(getProgramTypeLabel('LIVE_MENTORING')).toBe('1:1 LIVE 멘토링');
  });
});
