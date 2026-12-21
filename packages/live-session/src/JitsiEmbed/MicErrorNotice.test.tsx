import { describe, expect, it } from 'vitest';

import { getMicErrorMessage } from './MicErrorNotice';

describe('getMicErrorMessage', () => {
  it('권한 거부·장치 없음·그 밖의 오류를 나눠 안내한다', () => {
    expect(getMicErrorMessage('gum.permission_denied').title).toBe(
      '마이크 권한이 꺼져 있어요',
    );
    expect(getMicErrorMessage('gum.not_found').title).toBe(
      '마이크를 찾을 수 없어요',
    );
    expect(getMicErrorMessage('gum.not_readable').title).toBe(
      '마이크를 사용할 수 없어요',
    );
    expect(getMicErrorMessage(null).title).toBe('마이크를 사용할 수 없어요');
  });
});
