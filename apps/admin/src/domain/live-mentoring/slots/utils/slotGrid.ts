import { SLOT_MINUTES } from '@letscareer/utils/liveFeedbackSlotSchedule';
import type { Dayjs } from 'dayjs';

import type { FeedbackSlotVo } from '@/api/feedback/feedbackSchema';
import type { AdminLiveMentoringSlotInput } from '@/api/live-mentoring/liveMentoringSchema';
import dayjs from '@/lib/dayjs';

const LOCAL_DATE_TIME = 'YYYY-MM-DDTHH:mm:ss';

/** 표의 한 칸. `YYYY-MM-DD|HH:mm`(슬롯 시작 시각). 주를 옮겨도 같은 칸을 같은 키로 찾는다. */
export type CellKey = string;

/** 저장 전 변경. 새로 열 칸은 `open`, 닫을 칸은 지울 OPEN 슬롯 id 를 든다. */
export type CellChange = { type: 'open' } | { type: 'close'; slotId: number };
export type SlotChanges = ReadonlyMap<CellKey, CellChange>;

export const toCellKey = (date: string, time: string): CellKey =>
  `${date}|${time}`;

/** 서버 `LocalDateTime`(`YYYY-MM-DDTHH:mm:ss`) 시작 시각을 칸 키로. */
export const slotToCellKey = (startDate: string): CellKey =>
  toCellKey(startDate.slice(0, 10), startDate.slice(11, 16));

/** 칸 키를 30분 슬롯 요청 본문으로. */
export const cellKeyToSlotInput = (
  key: CellKey,
): AdminLiveMentoringSlotInput => {
  const [date, time] = key.split('|');
  const start = dayjs(`${date}T${time}:00`);
  return {
    startDate: start.format(LOCAL_DATE_TIME),
    endDate: start.add(SLOT_MINUTES, 'minute').format(LOCAL_DATE_TIME),
  };
};

export const indexSlotsByKey = (slots: FeedbackSlotVo[]) =>
  new Map(slots.map((slot) => [slotToCellKey(slot.startDate), slot]));

/** 예약·결제 대기 슬롯은 어드민도 열고 닫지 않는다. */
export const isLockedSlot = (slot?: FeedbackSlotVo) =>
  slot != null && slot.status !== 'OPEN';

/** 화면에 열림으로 보일지. 변경이 있으면 변경을, 없으면 서버 상태를 따른다. */
export const isCellOpen = (
  changes: SlotChanges,
  key: CellKey,
  slot?: FeedbackSlotVo,
) => {
  const change = changes.get(key);
  if (change) return change.type === 'open';
  return slot?.status === 'OPEN';
};

/**
 * 칸 하나를 열거나 닫은 결과를 새 변경 목록으로 돌려준다.
 * 서버 상태와 같아지면 변경에서 빼고, 잠긴 칸에는 변경을 남기지 않는다.
 */
export const setCellOpen = (
  changes: SlotChanges,
  key: CellKey,
  open: boolean,
  slot?: FeedbackSlotVo,
): SlotChanges => {
  const next = new Map(changes);
  const serverOpen = slot?.status === 'OPEN';
  if (isLockedSlot(slot) || open === serverOpen) {
    next.delete(key);
  } else if (open) {
    next.set(key, { type: 'open' });
  } else if (slot) {
    next.set(key, { type: 'close', slotId: slot.feedbackSlotId });
  }
  return next;
};

/**
 * 보고 있는 주의 변경을 최신 슬롯에 다시 맞춘다. 저장이 실패해 다시 읽은 뒤
 * 이미 열렸거나 예약된 칸의 변경이 남아 같은 요청을 되풀이하지 않게 한다.
 * 다른 주의 변경은 고른 그대로 둔다.
 */
export const reconcileChanges = (
  changes: SlotChanges,
  slotsByKey: ReadonlyMap<CellKey, FeedbackSlotVo>,
  weekDates: string[],
): SlotChanges => {
  let next = changes;
  changes.forEach((change, key) => {
    if (!weekDates.includes(key.slice(0, 10))) return;
    next = setCellOpen(next, key, change.type === 'open', slotsByKey.get(key));
  });
  return next;
};

/** 저장 요청. 추가분은 시각순 30분 슬롯, 해제분은 OPEN 슬롯 id. */
export const toSaveRequest = (changes: SlotChanges) => {
  const creates: AdminLiveMentoringSlotInput[] = [];
  const deletes: number[] = [];
  [...changes.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([key, change]) => {
      if (change.type === 'open') creates.push(cellKeyToSlotInput(key));
      else deletes.push(change.slotId);
    });
  return { creates, deletes };
};

/** 그 날이 속한 주의 월요일 00:00. */
export const toWeekStart = (date: Dayjs): Dayjs =>
  date.startOf('day').subtract((date.day() + 6) % 7, 'day');

/** 월요일부터 7일의 `YYYY-MM-DD`. */
export const toWeekDates = (weekStart: Dayjs): string[] =>
  Array.from({ length: 7 }, (_, i) =>
    weekStart.add(i, 'day').format('YYYY-MM-DD'),
  );

/** 그 주 슬롯 조회 범위. 월 00:00 부터 다음 월 00:00 까지. */
export const toWeekRange = (weekStart: Dayjs) => ({
  startDate: weekStart.format(LOCAL_DATE_TIME),
  endDate: weekStart.add(7, 'day').format(LOCAL_DATE_TIME),
});
