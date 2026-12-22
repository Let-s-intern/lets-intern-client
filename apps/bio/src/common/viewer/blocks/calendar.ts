import type { BlockDataOf } from '@/common/doc/schema';

export type Schedule = BlockDataOf<'schedule'>['items'][number];

export interface Month {
  year: number;
  month: number;
}

export function monthCells({ year, month }: Month): (string | null)[] {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return [
    ...Array<null>(first).fill(null),
    ...Array.from(
      { length: last },
      (_, i) => `${prefix}-${String(i + 1).padStart(2, '0')}`,
    ),
  ];
}

export function moveMonth({ year, month }: Month, step: number): Month {
  const date = new Date(Date.UTC(year, month - 1 + step, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function isOn(item: Schedule, day: string): boolean {
  const start = item.start.slice(0, 10);
  return (
    Boolean(start) && start <= day && day <= (item.end.slice(0, 10) || start)
  );
}

export function formatPeriod({ start, end }: Schedule): string {
  const format = (value: string) => {
    const [date, time] = value.split('T');
    const [, month, day] = date.split('-').map(Number);
    return `${month}월 ${day}일${time ? ` ${time}` : ''}`;
  };
  if (!start) return '';
  return end && end !== start
    ? `${format(start)} - ${format(end)}`
    : format(start);
}

/** 달력과 일정 목록을 이미지 한 장으로 저장한다. */
export function saveCalendarImage(title: string, items: Schedule[], at: Month) {
  const cells = monthCells(at);
  const days = cells.filter((c): c is string => Boolean(c));
  const rows = Math.ceil(cells.length / 7);
  const listed = items.filter((item) => days.some((day) => isOn(item, day)));
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 300 + rows * 110 + listed.length * 64 + 60;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const text = (
    value: string,
    x: number,
    y: number,
    font: string,
    color = '#111',
  ) => {
    ctx.font = `${font} 'Pretendard Variable', sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, 960);
  };
  ctx.fillStyle = '#FFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  text(title || '일정', 60, 90, '700 44px');
  text(`${at.year}년 ${at.month}월`, 60, 150, '600 32px', '#666');
  ctx.textAlign = 'center';
  [...'일월화수목금토'].forEach((name, i) => {
    text(name, 128 + i * 137, 230, '600 26px', '#888');
  });
  cells.forEach((day, i) => {
    if (!day) return;
    const x = 128 + (i % 7) * 137;
    const y = 300 + Math.floor(i / 7) * 110;
    const active = items.some((item) => isOn(item, day));
    if (active) {
      ctx.fillStyle = '#4880EE';
      ctx.beginPath();
      ctx.arc(x, y - 11, 38, 0, Math.PI * 2);
      ctx.fill();
    }
    text(
      String(Number(day.slice(8))),
      x,
      y,
      '600 30px',
      active ? '#FFF' : '#111',
    );
  });
  ctx.textAlign = 'left';
  listed.forEach((item, i) => {
    text(
      `${formatPeriod(item)}  ${item.title}`,
      60,
      320 + rows * 110 + i * 64,
      '500 28px',
    );
  });
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `calendar-${at.year}-${at.month}.png`;
  link.click();
}
