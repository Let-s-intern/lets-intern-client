import { describe, expect, it } from 'vitest';

import { toSlotInputs } from './slotRange';

describe('toSlotInputs', () => {
  it('시작~종료를 30분 슬롯으로 쪼갠다', () => {
    expect(toSlotInputs('2026-12-20', '10:00', '11:30')).toEqual({
      slots: [
        { startDate: '2026-12-20T10:00:00', endDate: '2026-12-20T10:30:00' },
        { startDate: '2026-12-20T10:30:00', endDate: '2026-12-20T11:00:00' },
        { startDate: '2026-12-20T11:00:00', endDate: '2026-12-20T11:30:00' },
      ],
    });
  });

  it('빈 값, 30분 단위가 아닌 시각, 거꾸로 된 구간을 거절한다', () => {
    expect(toSlotInputs('', '10:00', '11:00')).toHaveProperty('error');
    expect(toSlotInputs('2026-12-20', '10:15', '11:00')).toHaveProperty(
      'error',
    );
    expect(toSlotInputs('2026-12-20', '11:00', '11:00')).toHaveProperty(
      'error',
    );
    expect(toSlotInputs('2026-12-20', '11:00', '10:00')).toHaveProperty(
      'error',
    );
  });
});
