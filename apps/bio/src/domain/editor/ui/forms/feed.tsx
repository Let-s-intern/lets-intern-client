'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { metaOf } from '@/common/doc/blockMeta';
import { type FeedItem, feedItems } from '@/common/doc/feed';
import { type Block, FEED_TYPES, type FeedType } from '@/common/doc/schema';
import {
  ChoiceCards,
  Field,
  Range,
  Segmented,
  SwitchRow,
  TextInput,
  Toggle,
} from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';
import { SortableList } from '@/common/ui/SortableList';
import { useEditor } from '../../hooks/useEditor';
import { LayoutIcon } from '../LayoutIcon';
import type { FormProps } from './links';

export function FeedForm({ block, set }: FormProps<Block<FeedType>>) {
  const { feeds } = useEditor();
  const { title, layout, count, pick, picked, info, more } = block.data;
  const items = (feeds[block.type] ?? []).filter((item) => !item.upcoming);
  const { name } = metaOf(block.type);
  const shown = feedItems(
    { ...block, data: { ...block.data, info: true } },
    feeds,
  );
  // 켜고 끄거나 옮기면 그때 보이던 것에서 이어서 직접 고른다
  const base = pick ? picked : shown.map((item) => item.id);
  const choose = (next: string[]) => set({ pick: true, picked: next });
  const reorder = (next: FeedItem[]) => {
    const ids = next.map((item) => item.id);
    choose([...ids, ...base.filter((id) => !ids.includes(id))]);
  };
  return (
    <>
      <Field label="대표 문구">
        <TextInput
          label="대표 문구"
          maxLength={200}
          placeholder="목록 위에 보일 문구를 적어 주세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'large', name: '큰 카드', icon: <LayoutIcon kind="card" /> },
            { id: 'list', name: '목록', icon: <LayoutIcon kind="list" /> },
            {
              id: 'grid2',
              name: '2열 배치',
              icon: <LayoutIcon kind="grid2" />,
            },
            {
              id: 'grid3',
              name: '3열 배치',
              icon: <LayoutIcon kind="grid3" />,
            },
            {
              id: 'carousel1',
              name: '1 캐러셀',
              icon: <LayoutIcon kind="carousel1" />,
            },
            {
              id: 'carousel2',
              name: '2 캐러셀',
              icon: <LayoutIcon kind="carousel2" />,
            },
          ]}
        />
      </Field>
      <Field
        label="보여줄 항목"
        hint="자동은 새로 올라온 것이 알아서 나오고, 직접 선택은 아래에서 켠 것만 나옵니다. 마감된 것은 둘 다 빠집니다"
      >
        <Segmented
          label="보여줄 항목"
          value={pick ? 'pick' : 'auto'}
          onChange={(value) =>
            set(value === 'pick' ? { pick: true } : { pick: false, hidden: [] })
          }
          choices={[
            { id: 'pick', name: '직접 선택' },
            { id: 'auto', name: '자동' },
          ]}
        />
      </Field>
      {!pick && (
        <Range
          label="최대 개수"
          value={count}
          min={1}
          max={20}
          unit="개"
          onChange={(value) => set({ count: value })}
        />
      )}
      {['challenge', 'live', 'mentoring'].includes(block.type) && (
        <SwitchRow
          label={block.type === 'mentoring' ? '가격 표시' : '마감일 표시'}
          checked={info}
          onChange={(value) => set({ info: value })}
        />
      )}
      <SwitchRow
        label="전체 보기 버튼"
        checked={more}
        onChange={(value) => set({ more: value })}
      />
      <Field
        label={`지금 가져온 ${name} ${items.length}개 중 ${shown.length}개 표시`}
        hint="켜진 것이 위에서부터 이 순서대로 보입니다. 점 모양 손잡이를 끌어 순서를 바꿉니다. 직접 켜고 끄거나 옮기면 직접 선택으로 바뀝니다"
      >
        {items.length ? (
          <div className="max-h-[420px] overflow-y-auto rounded-[5px] border border-line">
            <SortableList items={shown} onChange={reorder}>
              {(item, handle) => (
                <ItemRow
                  item={item}
                  handle={handle}
                  onToggle={() => choose(base.filter((id) => id !== item.id))}
                />
              )}
            </SortableList>
            {items
              .filter((item) => !shown.includes(item))
              .map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onToggle={() =>
                    choose([...base.filter((id) => id !== item.id), item.id])
                  }
                />
              ))}
          </div>
        ) : (
          <p className="rounded-[5px] border border-line py-6 text-center text-sm text-sub">
            지금 보여줄 항목이 없습니다. 생기면 자동으로 나옵니다
          </p>
        )}
      </Field>
    </>
  );
}

function ItemRow({
  item,
  handle,
  onToggle,
}: {
  item: FeedItem;
  /** 있으면 켜진 항목이다 */
  handle?: React.ReactNode;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#ECECF0] bg-white px-3 py-2">
      {handle ?? <span className="w-5 shrink-0" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.image}
        alt=""
        loading="lazy"
        className="size-9 shrink-0 rounded-[4px] object-cover"
      />
      <span
        className={clsx(
          'line-clamp-2 min-w-0 flex-1 text-sm font-semibold',
          !handle && 'opacity-40',
        )}
      >
        {item.title}
      </span>
      <Toggle
        label={`${item.title} 노출`}
        checked={Boolean(handle)}
        onChange={onToggle}
      />
    </div>
  );
}

const day = (value: string) => value.slice(0, 16).replace('T', ' ');

/** 신청기간을 읽기 좋게. 기간이 없으면 빈 문자열. */
export function periodText({
  start,
  end,
}: Pick<FeedItem, 'start' | 'end'>): string {
  return start || end ? `${day(start)} ~ ${day(end)}` : '';
}

/** 렛츠커리어 상품이나 글 하나를 골라 링크를 채운다. */
export function FeedPicker({
  onPick,
  onClose,
}: {
  onPick: (item: FeedItem) => void;
  onClose: () => void;
}) {
  const { feeds } = useEditor();
  const [type, setType] = useState<FeedType>('challenge');
  const [query, setQuery] = useState('');
  const word = query.trim().toLowerCase();
  const items = (feeds[type] ?? []).filter((item) =>
    item.title.toLowerCase().includes(word),
  );
  return (
    <Modal title="렛츠커리어에서 불러오기" onClose={onClose}>
      <div
        role="radiogroup"
        aria-label="종류"
        className="mb-3 flex flex-wrap gap-1.5"
      >
        {FEED_TYPES.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={type === id}
            onClick={() => setType(id)}
            className={clsx(
              'h-9 rounded-full px-3.5 text-sm font-semibold',
              type === id ? 'bg-black text-white' : 'bg-[#F3F4F7] text-sub',
            )}
          >
            {metaOf(id).name}
          </button>
        ))}
      </div>
      <TextInput
        label="제목으로 찾기"
        placeholder="제목으로 찾기"
        value={query}
        onChange={setQuery}
      />
      <ul className="mt-3 h-[380px] overflow-y-auto">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onPick(item)}
              className="flex w-full items-center gap-3 rounded-[8px] p-2 text-left hover:bg-[#F3F4F7]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className="h-12 w-16 shrink-0 rounded-[5px] bg-[#F3F4F7] object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-semibold">
                  {item.title}
                </span>
                {periodText(item) && (
                  <span className="mt-0.5 block text-xs text-sub">
                    {item.upcoming && (
                      <b className="mr-1 text-accent">모집 예정</b>
                    )}
                    {periodText(item)}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
        {!items.length && (
          <li className="py-16 text-center text-sm text-sub">
            {word ? '찾는 항목이 없습니다' : '지금 불러올 항목이 없습니다'}
          </li>
        )}
      </ul>
    </Modal>
  );
}
