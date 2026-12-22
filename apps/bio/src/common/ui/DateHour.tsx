'use client';

import clsx from 'clsx';
import { useCallback, useRef, useState } from 'react';
import { Popover } from './Popover';
import { Select } from './Select';

const DAYS = [...'일월화수목금토'];
const pad = (n: number) => String(n).padStart(2, '0');

/** 값은 `2026-12-22T23:00` 꼴의 한국 시간이다. */
export function nowKst(addHours = 0): string {
  const now = new Date(Date.now() + (9 + addHours) * 3_600_000);
  return `${now.toISOString().slice(0, 13)}:00`;
}

function dateText(value: string): string {
  if (!value) return '';
  const day = DAYS[new Date(`${value.slice(0, 10)}T00:00:00Z`).getUTCDay()];
  return `${value.slice(0, 10).replaceAll('-', '.')} ${day}요일`;
}

export function Calendar({
  value,
  min = '',
  max = '9999',
  onChange,
}: {
  value: string;
  /** 고를 수 있는 첫날과 마지막 날 */
  min?: string;
  max?: string;
  onChange: (date: string) => void;
}) {
  const [month, setMonth] = useState(() => (value || nowKst()).slice(0, 7));
  const [year, number] = month.split('-').map(Number);
  const move = (delta: number) =>
    setMonth(
      new Date(Date.UTC(year, number - 1 + delta, 1)).toISOString().slice(0, 7),
    );
  // 월요일부터 시작한다
  const lead = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const weeks = Math.ceil((lead + last) / 7);
  const cells = Array.from({ length: weeks * 7 }, (_, i) =>
    new Date(Date.UTC(year, number - 1, i - lead + 1))
      .toISOString()
      .slice(0, 10),
  );
  const arrow = 'h-11 w-11 text-lg hover:bg-[#F0F0F0]';
  return (
    <div className="border border-[#A0A096] bg-white">
      <div className="flex items-center">
        <button
          type="button"
          aria-label="이전 해"
          className={arrow}
          onClick={() => move(-12)}
        >
          «
        </button>
        <button
          type="button"
          aria-label="이전 달"
          className={arrow}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <span className="flex-1 text-center">
          {year}년 {number}월
        </span>
        <button
          type="button"
          aria-label="다음 달"
          className={arrow}
          onClick={() => move(1)}
        >
          ›
        </button>
        <button
          type="button"
          aria-label="다음 해"
          className={arrow}
          onClick={() => move(12)}
        >
          »
        </button>
      </div>
      <div className="grid grid-cols-7 pt-3 text-center">
        {[...'월화수목금토일'].map((name) => (
          <span key={name} className="py-1.5 text-xs font-bold">
            {name}
          </span>
        ))}
        {cells.map((cell) => {
          const selected = value.slice(0, 10) === cell;
          return (
            <button
              key={cell}
              type="button"
              aria-label={cell}
              aria-pressed={selected}
              disabled={cell < min || cell > max}
              onClick={() => onChange(cell)}
              className={clsx(
                'h-9 disabled:cursor-not-allowed disabled:opacity-25',
                selected
                  ? 'bg-accent text-white'
                  : cell.slice(0, 7) === month
                    ? 'hover:bg-[#F0F0F0]'
                    : 'text-[#B9BAC6] hover:bg-[#F0F0F0]',
              )}
            >
              {Number(cell.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateHour({
  label,
  value,
  onChange,
  inline,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** 달력을 늘 펼쳐 둔다 */
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hour = value ? Number(value.slice(11, 13)) : 0;
  // 불러온 신청기간은 23:59 처럼 분이 있을 수 있다
  const minute = value.slice(14, 16) || '00';
  const box =
    'h-[46px] rounded-[5px] border border-[#8B8D9C] bg-white px-3 text-left text-base font-medium';
  return (
    <div>
      <div className="flex gap-[5px]">
        <button
          type="button"
          aria-label={`${label} 날짜`}
          aria-expanded={inline || open}
          onClick={() => setOpen(!open)}
          className={clsx(box, 'flex-1', !value && 'text-[#C4C5D0]')}
        >
          {dateText(value) || '날짜를 골라 주세요'}
        </button>
        <Select
          label={`${label} 시각`}
          value={String(hour)}
          disabled={!value}
          onChange={(next) =>
            onChange(`${value.slice(0, 10)}T${pad(Number(next))}:00`)
          }
          options={Array.from({ length: 24 }, (_, i) => ({
            id: String(i),
            name:
              i === hour && minute !== '00'
                ? `${pad(i)}시 ${minute}분`
                : `${pad(i)}시`,
          }))}
          className="h-[46px] w-[140px] text-base"
        />
      </div>
      {(inline || open) && (
        <div className={inline ? 'mt-5' : 'mt-2'}>
          <Calendar
            value={value}
            onChange={(date) => {
              onChange(`${date}T${value.slice(11, 16) || '00:00'}`);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

/** 누르면 달력이 뜨는 날짜 칸. 값은 `2026-12-22` 꼴이다. */
export function DatePicker({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={clsx(
          'h-[46px] min-w-[116px] rounded-[5px] border bg-white px-3 text-left text-[15px] font-semibold',
          open ? 'border-black' : 'border-[#8B8D9C]',
          !value && 'text-[#A9ABB8]',
        )}
      >
        {value ? value.replaceAll('-', '.') : label}
      </button>
      {open && (
        <Popover anchor={button} width={320} height={380} onClose={close}>
          <Calendar
            value={value}
            min={min || undefined}
            max={max || undefined}
            onChange={(date) => {
              onChange(date);
              close();
            }}
          />
        </Popover>
      )}
    </>
  );
}
