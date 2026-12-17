import type { AdminLiveMentoringSlotInput } from '@/api/live-mentoring/liveMentoringSchema';

/** 슬롯 길이는 30분 고정이다. 1대1 60분 예약은 이어진 슬롯 두 개를 쓴다. */
const SLOT_MINUTES = 30;

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (totalMinutes: number): string => {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}:00`;
};

/**
 * 날짜·시작·종료(`HH:mm`)를 30분 슬롯 요청 목록으로 쪼갠다.
 * 같은 날 안에서만 받는다. 맞지 않으면 사람이 읽을 이유를 돌려준다.
 */
export const toSlotInputs = (
  date: string,
  start: string,
  end: string,
): { slots: AdminLiveMentoringSlotInput[] } | { error: string } => {
  if (!date || !start || !end) {
    return { error: '날짜와 시작·종료 시각을 모두 넣어 주세요.' };
  }
  const startMinutes = toMinutes(start);
  const endMinutes = toMinutes(end);
  if (startMinutes % SLOT_MINUTES !== 0 || endMinutes % SLOT_MINUTES !== 0) {
    return { error: '시각은 30분 단위(정각·30분)로 넣어 주세요.' };
  }
  if (endMinutes <= startMinutes) {
    return { error: '종료 시각은 시작 시각보다 늦어야 합니다.' };
  }

  const slots: AdminLiveMentoringSlotInput[] = [];
  for (let m = startMinutes; m < endMinutes; m += SLOT_MINUTES) {
    slots.push({
      startDate: `${date}T${toTime(m)}`,
      endDate: `${date}T${toTime(m + SLOT_MINUTES)}`,
    });
  }
  return { slots };
};
