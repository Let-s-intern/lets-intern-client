import { fireEvent, render, screen } from '@testing-library/react';
import type { Dayjs } from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FeedbackSlotVo } from '@/api/feedback/feedbackSchema';
import dayjs from '@/lib/dayjs';
import {
  indexSlotsByKey,
  setCellOpen,
  type SlotChanges,
} from '../utils/slotGrid';
import SlotWeekGrid from './SlotWeekGrid';

const slots: FeedbackSlotVo[] = [
  {
    feedbackSlotId: 1,
    startDate: '2026-12-18T10:00:00',
    endDate: '2026-12-18T10:30:00',
    status: 'OPEN',
  },
  {
    feedbackSlotId: 2,
    startDate: '2026-12-18T11:00:00',
    endDate: '2026-12-18T11:30:00',
    status: 'RESERVED',
  },
  {
    feedbackSlotId: 3,
    startDate: '2026-12-18T11:30:00',
    endDate: '2026-12-18T12:00:00',
    status: 'HELD',
  },
];

const THIS_WEEK = dayjs('2026-12-14T00:00:00');
const onPaint = vi.fn();
const onWeekChange = vi.fn();

const renderGrid = ({
  weekStart = THIS_WEEK,
  changes = new Map(),
}: { weekStart?: Dayjs; changes?: SlotChanges } = {}) =>
  render(
    <SlotWeekGrid
      weekStart={weekStart}
      onWeekChange={onWeekChange}
      slotsByKey={indexSlotsByKey(slots)}
      changes={changes}
      disabled={false}
      onPaint={onPaint}
    />,
  );

const cell = (label: string) => screen.getByRole('button', { name: label });

beforeEach(() => {
  // 2026-12-17(목) 12:00. 이번 주는 12.14(월) ~ 12.20(일)
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-17T12:00:00'));
});

afterEach(() => {
  vi.useRealTimers();
  onPaint.mockReset();
  onWeekChange.mockReset();
});

describe('SlotWeekGrid', () => {
  it('월요일부터 7일 × 09:00~22:30 30분 칸을 그린다', () => {
    renderGrid();

    expect(screen.getByText('12.14 ~ 12.20')).toBeInTheDocument();
    expect(screen.getByText('12.14 (월)')).toBeInTheDocument();
    expect(screen.getByText('12.20 (일)')).toBeInTheDocument();
    expect(cell('12.14 (월) 09:00')).toBeInTheDocument();
    expect(cell('12.20 (일) 22:30')).toBeInTheDocument();
  });

  it('칸 상태: 열림, 예약·결제 대기 잠금, 지난 시각 잠금, 빈칸', () => {
    renderGrid({
      changes: setCellOpen(new Map(), '2026-12-18|14:00', true),
    });

    expect(cell('12.18 (금) 10:00')).toHaveAttribute('aria-pressed', 'true');
    expect(cell('12.18 (금) 14:00')).toHaveAttribute('aria-pressed', 'true');
    expect(cell('12.18 (금) 11:00')).toBeDisabled();
    expect(cell('12.18 (금) 11:00')).toHaveTextContent('예약됨');
    expect(cell('12.18 (금) 11:30')).toBeDisabled();
    expect(cell('12.18 (금) 11:30')).toHaveTextContent('결제 대기');
    expect(cell('12.17 (목) 11:30')).toBeDisabled();
    expect(cell('12.17 (목) 12:30')).toBeEnabled();
    expect(cell('12.18 (금) 09:00')).toHaveAttribute('aria-pressed', 'false');
  });

  it('누른 칸이 닫혀 있으면 열고, 열려 있으면 닫는다', () => {
    renderGrid();

    fireEvent.mouseDown(cell('12.18 (금) 09:00'));
    expect(onPaint).toHaveBeenLastCalledWith('2026-12-18|09:00', true);
    fireEvent.mouseUp(window);

    fireEvent.mouseDown(cell('12.18 (금) 10:00'));
    expect(onPaint).toHaveBeenLastCalledWith('2026-12-18|10:00', false);
  });

  it('끄는 동안 처음 칸의 반대 상태로 칠하고, 잠긴 칸은 건너뛴다', () => {
    renderGrid();

    fireEvent.mouseDown(cell('12.18 (금) 09:00'));
    fireEvent.mouseEnter(cell('12.18 (금) 09:30'));
    fireEvent.mouseEnter(cell('12.18 (금) 11:00'));
    fireEvent.mouseEnter(cell('12.17 (목) 09:30'));
    fireEvent.mouseUp(window);
    fireEvent.mouseEnter(cell('12.18 (금) 12:00'));

    expect(onPaint.mock.calls).toEqual([
      ['2026-12-18|09:00', true],
      ['2026-12-18|09:30', true],
    ]);
  });

  it('잠긴 칸은 눌러도 반응하지 않는다', () => {
    renderGrid();

    fireEvent.mouseDown(cell('12.18 (금) 11:00'));
    fireEvent.mouseDown(cell('12.15 (화) 10:00'));

    expect(onPaint).not.toHaveBeenCalled();
  });

  it('이번 주보다 앞으로는 못 가고, 다음 주로는 간다', () => {
    const { unmount } = renderGrid();

    expect(screen.getByRole('button', { name: '이전 주' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '다음 주' }));
    expect(onWeekChange.mock.calls[0][0].format('YYYY-MM-DD')).toBe(
      '2026-12-21',
    );
    unmount();

    renderGrid({ weekStart: THIS_WEEK.add(7, 'day') });
    fireEvent.click(screen.getByRole('button', { name: '이전 주' }));
    expect(onWeekChange.mock.calls[1][0].format('YYYY-MM-DD')).toBe(
      '2026-12-14',
    );
  });
});
