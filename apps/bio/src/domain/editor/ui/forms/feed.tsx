'use client';

import { metaOf } from '@/common/doc/blockMeta';
import type { Block, FeedType } from '@/common/doc/schema';
import {
  ChoiceCards,
  Field,
  Range,
  SwitchRow,
  TextInput,
  Toggle,
} from '@/common/ui/form';
import { useEditor } from '../../hooks/useEditor';
import { LayoutIcon } from '../LayoutIcon';
import type { FormProps } from './links';

export function FeedForm({ block, set }: FormProps<Block<FeedType>>) {
  const { feeds } = useEditor();
  const { title, layout, count, hidden, info, more } = block.data;
  const items = feeds[block.type] ?? [];
  const { name } = metaOf(block.type);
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
      <Range
        label="최대 개수"
        value={count}
        min={1}
        max={20}
        unit="개"
        onChange={(value) => set({ count: value })}
      />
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
        label={`지금 가져온 ${name} ${items.length}개`}
        hint="끄면 이 블럭에서만 숨깁니다. 새로 올라온 것은 자동으로 나옵니다"
      >
        {items.length ? (
          <ul className="max-h-[320px] divide-y divide-[#ECECF0] overflow-y-auto rounded-[5px] border border-line">
            {items.map((item) => {
              const shown = !hidden.includes(item.id);
              return (
                <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="size-9 shrink-0 rounded-[4px] object-cover"
                  />
                  <span
                    className={`line-clamp-2 min-w-0 flex-1 text-sm font-semibold ${shown ? '' : 'opacity-40'}`}
                  >
                    {item.title}
                  </span>
                  <Toggle
                    label={`${item.title} 노출`}
                    checked={shown}
                    onChange={(on) =>
                      set({
                        hidden: on
                          ? hidden.filter((id) => id !== item.id)
                          : [...hidden, item.id].slice(-200),
                      })
                    }
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-[5px] border border-line py-6 text-center text-sm text-sub">
            지금 보여줄 항목이 없습니다. 생기면 자동으로 나옵니다
          </p>
        )}
      </Field>
    </>
  );
}
