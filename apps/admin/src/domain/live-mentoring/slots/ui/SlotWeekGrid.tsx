import { SLOT_START_TIMES } from '@letscareer/utils/liveFeedbackSlotSchedule';
import { Button } from '@mui/material';
import type { Dayjs } from 'dayjs';
import { useEffect, useRef } from 'react';

import type {
  FeedbackSlotStatus,
  FeedbackSlotVo,
} from '@/api/feedback/feedbackSchema';
import dayjs from '@/lib/dayjs';
import { cn } from '@/utils/cn';
import {
  isCellOpen,
  isLockedSlot,
  toCellKey,
  toWeekDates,
  toWeekStart,
  type CellKey,
  type SlotChanges,
} from '../utils/slotGrid';

const LOCKED_LABELS: Partial<Record<FeedbackSlotStatus, string>> = {
  RESERVED: '예약됨',
  HELD: '결제 대기',
};

interface SlotWeekGridProps {
  weekStart: Dayjs;
  onWeekChange: (weekStart: Dayjs) => void;
  slotsByKey: ReadonlyMap<CellKey, FeedbackSlotVo>;
  changes: SlotChanges;
  /** 불러오거나 저장하는 동안 칸을 막는다. 주 이동은 막지 않는다. */
  disabled: boolean;
  onPaint: (key: CellKey, open: boolean) => void;
}

/**
 * 월요일부터 7일 × 30분 칸의 주간 표. 칸을 누르거나 끌어서 열고 닫는다.
 * 처음 누른 칸이 열려 있으면 끄는 동안 닫고, 아니면 연다.
 * 예약·결제 대기 칸과 지난 시각은 누를 수 없다.
 */
const SlotWeekGrid = ({
  weekStart,
  onWeekChange,
  slotsByKey,
  changes,
  disabled,
  onPaint,
}: SlotWeekGridProps) => {
  // 끄는 동안 칠할 상태. 렌더에 쓰지 않으므로 ref 에 둔다.
  const dragOpenRef = useRef<boolean | null>(null);

  useEffect(() => {
    const stopDrag = () => {
      dragOpenRef.current = null;
    };
    window.addEventListener('mouseup', stopDrag);
    return () => window.removeEventListener('mouseup', stopDrag);
  }, []);

  const now = dayjs();
  const weekDates = toWeekDates(weekStart);
  const canGoPrevWeek = weekStart.isAfter(toWeekStart(now));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Button
          size="small"
          disabled={!canGoPrevWeek}
          onClick={() => onWeekChange(weekStart.subtract(7, 'day'))}
        >
          이전 주
        </Button>
        <span className="text-sm font-semibold">
          {weekStart.format('MM.DD')} ~{' '}
          {weekStart.add(6, 'day').format('MM.DD')}
        </span>
        <Button
          size="small"
          onClick={() => onWeekChange(weekStart.add(7, 'day'))}
        >
          다음 주
        </Button>
      </div>

      <table className="w-full table-fixed border-collapse select-none text-xs">
        <thead>
          <tr>
            <th className="w-14" />
            {weekDates.map((date) => (
              <th key={date} className="py-1 font-medium text-neutral-30">
                {dayjs(date).format('MM.DD (dd)')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SLOT_START_TIMES.map((time) => (
            <tr key={time}>
              <th className="pr-2 text-right font-normal text-neutral-40">
                {time}
              </th>
              {weekDates.map((date) => {
                const key = toCellKey(date, time);
                const slot = slotsByKey.get(key);
                const locked = isLockedSlot(slot);
                const past = dayjs(`${date}T${time}`).isBefore(now);
                const open = isCellOpen(changes, key, slot);
                const inactive = disabled || locked || past;
                return (
                  <td key={key} className="border border-neutral-80 p-0">
                    <button
                      type="button"
                      aria-label={`${dayjs(date).format('MM.DD (dd)')} ${time}`}
                      aria-pressed={open}
                      disabled={inactive}
                      className={cn(
                        'h-6 w-full truncate text-[11px]',
                        locked
                          ? 'bg-neutral-80 text-neutral-40'
                          : open
                            ? 'bg-primary text-white'
                            : 'bg-white',
                        !inactive && !open && 'hover:bg-primary-10',
                        past && 'opacity-40',
                        inactive && 'cursor-not-allowed',
                      )}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        if (inactive) return;
                        dragOpenRef.current = !open;
                        onPaint(key, !open);
                      }}
                      onMouseEnter={() => {
                        if (inactive || dragOpenRef.current === null) return;
                        onPaint(key, dragOpenRef.current);
                      }}
                    >
                      {slot ? LOCKED_LABELS[slot.status] : null}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SlotWeekGrid;
