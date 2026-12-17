import { describe, expect, it } from 'vitest';

import type { FeedbackSlotVo } from '@/api/feedback/feedbackSchema';
import dayjs from '@/lib/dayjs';
import {
  cellKeyToSlotInput,
  indexSlotsByKey,
  isCellOpen,
  reconcileChanges,
  setCellOpen,
  slotToCellKey,
  toSaveRequest,
  toWeekDates,
  toWeekRange,
  toWeekStart,
  type SlotChanges,
} from './slotGrid';

const slot = (
  feedbackSlotId: number,
  startDate: string,
  status: FeedbackSlotVo['status'],
): FeedbackSlotVo => ({
  feedbackSlotId,
  startDate,
  endDate: dayjs(startDate).add(30, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
  status,
});

const OPEN = slot(1, '2026-12-21T10:00:00', 'OPEN');
const RESERVED = slot(2, '2026-12-21T11:00:00', 'RESERVED');
const HELD = slot(3, '2026-12-21T12:00:00', 'HELD');
const empty: SlotChanges = new Map();

describe('칸 키 변환', () => {
  it('슬롯 시작 시각을 날짜|시각 키로 바꾼다', () => {
    expect(slotToCellKey('2026-12-21T10:30:00')).toBe('2026-12-21|10:30');
  });

  it('키를 30분 슬롯 요청 본문으로 바꾼다. 마지막 칸은 23:00 에 끝난다', () => {
    expect(cellKeyToSlotInput('2026-12-21|10:30')).toEqual({
      startDate: '2026-12-21T10:30:00',
      endDate: '2026-12-21T11:00:00',
    });
    expect(cellKeyToSlotInput('2026-12-21|22:30').endDate).toBe(
      '2026-12-21T23:00:00',
    );
  });

  it('슬롯 목록을 키로 찾을 수 있게 묶는다', () => {
    const map = indexSlotsByKey([OPEN, RESERVED]);
    expect(map.get('2026-12-21|10:00')).toBe(OPEN);
    expect(map.get('2026-12-21|11:00')).toBe(RESERVED);
  });
});

describe('setCellOpen', () => {
  it('빈칸을 열면 추가, 열린 칸을 닫으면 그 슬롯 id 로 삭제가 된다', () => {
    const opened = setCellOpen(empty, '2026-12-22|09:00', true);
    expect(opened.get('2026-12-22|09:00')).toEqual({ type: 'open' });

    const closed = setCellOpen(empty, '2026-12-21|10:00', false, OPEN);
    expect(closed.get('2026-12-21|10:00')).toEqual({
      type: 'close',
      slotId: 1,
    });
  });

  it('서버 상태로 되돌아오면 변경에서 빠진다', () => {
    const opened = setCellOpen(empty, '2026-12-22|09:00', true);
    expect(setCellOpen(opened, '2026-12-22|09:00', false).size).toBe(0);
    expect(setCellOpen(empty, '2026-12-21|10:00', true, OPEN).size).toBe(0);
  });

  it('예약·결제 대기 칸에는 변경을 남기지 않는다', () => {
    expect(setCellOpen(empty, '2026-12-21|11:00', false, RESERVED).size).toBe(
      0,
    );
    expect(setCellOpen(empty, '2026-12-21|12:00', true, HELD).size).toBe(0);
  });

  it('원래 목록은 바꾸지 않는다', () => {
    const before = new Map(empty);
    setCellOpen(before, '2026-12-22|09:00', true);
    expect(before.size).toBe(0);
  });
});

describe('isCellOpen', () => {
  it('변경이 있으면 변경을, 없으면 서버 상태를 따른다', () => {
    expect(isCellOpen(empty, '2026-12-21|10:00', OPEN)).toBe(true);
    expect(isCellOpen(empty, '2026-12-21|11:00', RESERVED)).toBe(false);
    const closed = setCellOpen(empty, '2026-12-21|10:00', false, OPEN);
    expect(isCellOpen(closed, '2026-12-21|10:00', OPEN)).toBe(false);
  });
});

describe('toSaveRequest', () => {
  it('추가분은 시각순 30분 슬롯, 해제분은 슬롯 id 로 나눈다', () => {
    let changes = setCellOpen(empty, '2026-12-22|10:00', true);
    changes = setCellOpen(changes, '2026-12-22|09:30', true);
    changes = setCellOpen(changes, '2026-12-21|10:00', false, OPEN);

    expect(toSaveRequest(changes)).toEqual({
      creates: [
        { startDate: '2026-12-22T09:30:00', endDate: '2026-12-22T10:00:00' },
        { startDate: '2026-12-22T10:00:00', endDate: '2026-12-22T10:30:00' },
      ],
      deletes: [1],
    });
  });
});

describe('reconcileChanges', () => {
  const week = toWeekDates(dayjs('2026-12-21'));

  it('다시 읽은 슬롯과 같아졌거나 잠긴 칸의 변경은 보고 있는 주에서만 지운다', () => {
    let changes = setCellOpen(empty, '2026-12-21|10:00', true); // 그새 누가 열었다
    changes = setCellOpen(changes, '2026-12-21|11:00', false, {
      ...RESERVED,
      status: 'OPEN',
    }); // 닫으려던 사이 예약됐다
    changes = setCellOpen(changes, '2026-12-22|09:00', true); // 그대로 열 칸
    changes = setCellOpen(changes, '2026-12-28|09:00', true); // 다른 주

    const next = reconcileChanges(
      changes,
      indexSlotsByKey([OPEN, RESERVED]),
      week,
    );

    expect([...next.keys()]).toEqual(['2026-12-22|09:00', '2026-12-28|09:00']);
  });
});

describe('주 계산', () => {
  it('어느 요일이든 그 주 월요일 00:00 을 시작으로 잡는다', () => {
    expect(toWeekStart(dayjs('2026-12-17T15:20:00')).format()).toBe(
      dayjs('2026-12-14T00:00:00').format(),
    );
    expect(toWeekStart(dayjs('2026-12-20T23:00:00')).format('YYYY-MM-DD')).toBe(
      '2026-12-14',
    );
    expect(toWeekStart(dayjs('2026-12-14T00:00:00')).format('YYYY-MM-DD')).toBe(
      '2026-12-14',
    );
  });

  it('월요일부터 7일과 다음 월요일까지의 조회 범위를 만든다', () => {
    const weekStart = dayjs('2026-12-14T00:00:00');
    expect(toWeekDates(weekStart)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ]);
    expect(toWeekRange(weekStart)).toEqual({
      startDate: '2026-12-14T00:00:00',
      endDate: '2026-12-21T00:00:00',
    });
  });
});
