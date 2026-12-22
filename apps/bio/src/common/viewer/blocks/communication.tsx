'use client';

import clsx from 'clsx';
import { ChevronLeft, ChevronRight, PenLine, Search } from 'lucide-react';
import { useState } from 'react';
import type { Block } from '@/common/doc/schema';
import { isFilledSchedule } from '@/common/doc/visibility';
import { useViewer } from '../context';
import {
  buttonStyle,
  cardStyle,
  Img,
  Sheet,
  TrackedLink,
  useActionClass,
} from '../parts';
import { SubmitForm } from '../SubmitForm';
import {
  formatPeriod,
  isOn,
  type Month,
  monthCells,
  moveMonth,
  type Schedule,
} from './calendar';

function kstToday(): string {
  return new Date(Date.now() + 32_400_000).toISOString().slice(0, 10);
}

export function InquiryBlock({ block }: { block: Block<'inquiry'> }) {
  const { title, button, collect } = block.data;
  const items = block.data.items.filter((i) => i.title.trim());
  const { track } = useViewer();
  const action = useActionClass();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(items[0]?.id ?? '');
  const item = items.find((i) => i.id === selected);
  return (
    <section style={cardStyle} className="p-4 text-center">
      <h2 className="whitespace-pre-line text-[15px] font-bold">{title}</h2>
      <button
        type="button"
        className={clsx(
          'bio-button mt-3 h-[46px] w-full text-base font-semibold',
          action,
        )}
        style={buttonStyle}
        onClick={() => {
          track(block.id);
          setOpen(true);
        }}
      >
        {button || '문의하기'}
      </button>
      {open && (
        <Sheet title={title} onClose={() => setOpen(false)}>
          {items.length > 0 && (
            <select
              aria-label="문의 종류"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="mb-3 w-full rounded-[8px] border border-[#D0D0DA] bg-white px-3 py-2.5 text-[15px]"
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          )}
          <SubmitForm
            key={selected}
            kind="inquiry"
            blockId={block.id}
            item={item?.title || title}
            collect={collect}
            message="문의 내용을 적어 주세요"
            template={item?.template}
            button="보내기"
          />
        </Sheet>
      )}
    </section>
  );
}

export function CustomerBlock({ block }: { block: Block<'customer'> }) {
  const { title, description, collect } = block.data;
  return (
    <section
      style={{ ...cardStyle, background: '#FFFFFF', color: '#111111' }}
      className="p-4"
    >
      <h2 className="text-center text-[15px] font-bold">{title}</h2>
      {description && (
        <p className="mt-1.5 whitespace-pre-line text-center text-sm opacity-80">
          {description}
        </p>
      )}
      <div className="mt-3">
        <SubmitForm
          kind="customer"
          blockId={block.id}
          item={title}
          collect={collect}
          button="제출하기"
        />
      </div>
    </section>
  );
}

function ScheduleRow({
  blockId,
  item,
  large,
}: {
  blockId: string;
  item: Schedule;
  large?: boolean;
}) {
  return (
    <TrackedLink
      url={item.url}
      blockId={blockId}
      item={item.title}
      className={clsx(
        'flex items-center gap-3 rounded-[10px] bg-black/5 p-3 text-left',
        large && 'flex-col items-stretch',
      )}
    >
      {item.image && (
        <Img
          src={item.image}
          className={clsx(
            'shrink-0 rounded-[8px] object-cover',
            large ? 'aspect-[16/9] w-full' : 'size-11',
          )}
        />
      )}
      <span className="min-w-0">
        <span className="block text-sm font-bold">{item.title}</span>
        <span className="block text-xs opacity-70">{formatPeriod(item)}</span>
      </span>
    </TrackedLink>
  );
}

export function ScheduleBlock({ block }: { block: Block<'schedule'> }) {
  const { title, layout } = block.data;
  const items = block.data.items
    .filter(isFilledSchedule)
    .sort((a, b) => a.start.localeCompare(b.start));
  const today = kstToday();
  const [month, setMonth] = useState<Month>({
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)),
  });
  const [day, setDay] = useState('');
  const upcoming = items.filter(
    (i) => (i.end || i.start).slice(0, 10) >= today,
  );
  const main = upcoming[0] ?? items[0];
  const cells = monthCells(month);
  const inMonth = items.filter((item) => cells.some((c) => c && isOn(item, c)));
  const shown = day ? items.filter((item) => isOn(item, day)) : inMonth;

  return (
    <section style={cardStyle} className="p-4">
      {title && (
        <h2 className="mb-3 text-center text-[15px] font-bold">{title}</h2>
      )}
      {layout === 'calendar' && (
        <>
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="이전 달"
              onClick={() => {
                setDay('');
                setMonth(moveMonth(month, -1));
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <b className="text-sm">
              {month.year}년 {month.month}월
            </b>
            <button
              type="button"
              aria-label="다음 달"
              onClick={() => {
                setDay('');
                setMonth(moveMonth(month, 1));
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="mb-3 grid grid-cols-7 gap-y-1 text-center text-[13px]">
            {[...'일월화수목금토'].map((name) => (
              <span key={name} className="py-1 text-xs opacity-60">
                {name}
              </span>
            ))}
            {cells.map((cell, i) => {
              if (!cell) return <span key={`empty-${i}`} />;
              const active = items.some((item) => isOn(item, cell));
              return (
                <button
                  key={cell}
                  type="button"
                  disabled={!active}
                  aria-pressed={day === cell}
                  onClick={() => setDay(day === cell ? '' : cell)}
                  className={clsx(
                    'mx-auto flex size-8 items-center justify-center rounded-full',
                    cell === today && 'font-extrabold underline',
                    day === cell && 'ring-2 ring-accent ring-offset-1',
                  )}
                  style={
                    active
                      ? {
                          background: 'var(--btn)',
                          color: 'var(--on-btn)',
                          outline: '1px solid var(--on-btn)',
                        }
                      : undefined
                  }
                >
                  {Number(cell.slice(8))}
                </button>
              );
            })}
          </div>
        </>
      )}
      <div className="flex flex-col gap-2">
        {layout === 'card' && main && (
          <ScheduleRow blockId={block.id} item={main} large />
        )}
        {(layout === 'calendar'
          ? shown
          : layout === 'card'
            ? items.filter((i) => i !== main)
            : items
        ).map((item) => (
          <ScheduleRow key={item.id} blockId={block.id} item={item} />
        ))}
        {layout === 'calendar' && shown.length === 0 && (
          <p className="py-2 text-center text-sm opacity-60">
            이 달에는 일정이 없습니다
          </p>
        )}
      </div>
    </section>
  );
}

export function SearchBlock({
  block,
  query,
  onChange,
}: {
  block: Block<'search'>;
  query: string;
  onChange: (value: string) => void;
}) {
  return (
    <label
      className="flex h-[46px] items-center gap-2 px-3.5"
      style={{ ...cardStyle, background: '#FFFFFF', color: '#111111' }}
    >
      <input
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder={block.data.placeholder || '검색'}
        aria-label="페이지 안에서 검색"
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
      />
      <Search size={18} className="shrink-0 text-sub" />
    </label>
  );
}

export function GuestbookBlock({ block }: { block: Block<'guestbook'> }) {
  const { guestbook } = useViewer();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const entries = guestbook.filter((entry) => entry.blockId === block.id);
  return (
    <section style={cardStyle} className="overflow-hidden">
      {block.data.image && (
        <Img
          src={block.data.image}
          className="aspect-[16/9] w-full object-cover"
        />
      )}
      <div className="p-2.5">
        <h2 className="pb-3 pt-1 text-center text-base font-semibold">
          {block.data.title}
        </h2>
        <button
          type="button"
          className="bio-button flex h-[46px] w-full items-center justify-center gap-2 text-base font-semibold"
          style={buttonStyle}
          onClick={() => setOpen(true)}
        >
          글 남기기 <PenLine size={16} />
        </button>
        {entries.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2 text-left text-sm">
            {(all ? entries : entries.slice(0, 5)).map((entry) => (
              <li key={entry.id} className="rounded-[10px] bg-black/5 p-3">
                <p className="flex justify-between gap-2 text-xs opacity-70">
                  <b>{entry.name}</b>
                  <time>
                    {new Date(entry.createdAt).toLocaleDateString('ko-KR', {
                      timeZone: 'Asia/Seoul',
                    })}
                  </time>
                </p>
                <p className="mt-1 whitespace-pre-line">{entry.message}</p>
                {entry.reply && (
                  <p className="mt-2 whitespace-pre-line border-l-2 border-current pl-2 opacity-80">
                    {entry.reply}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        {!all && entries.length > 5 && (
          <button
            type="button"
            className="mt-2 w-full py-2 text-sm font-semibold underline"
            onClick={() => setAll(true)}
          >
            {entries.length}개 모두 보기
          </button>
        )}
      </div>
      {open && (
        <Sheet title={block.data.title} onClose={() => setOpen(false)}>
          <SubmitForm
            kind="guestbook"
            blockId={block.id}
            collect={{ name: true, email: false, phone: false }}
            message="남길 글을 적어 주세요"
            button="남기기"
            onDone={() => location.reload()}
          />
        </Sheet>
      )}
    </section>
  );
}
