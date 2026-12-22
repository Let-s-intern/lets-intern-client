'use client';

import { ChevronDown, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { type Block, type LinkItem, newId } from '@/common/doc/schema';
import { SNS_CHANNELS } from '@/common/doc/sns';
import {
  ChoiceCards,
  Field,
  ImageField,
  Options,
  Segmented,
  TextInput,
} from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';
import { SortableList } from '@/common/ui/SortableList';
import { SnsIcon } from '@/common/viewer/SnsIcon';
import { LayoutIcon } from '../LayoutIcon';

export interface FormProps<T extends Block> {
  block: T;
  /** 블럭 내용의 일부를 바꾼다 */
  set: (patch: Partial<T['data']>) => void;
}

export function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mx-auto flex h-11 min-w-[200px] items-center justify-center gap-1 rounded-[4px] bg-[#2F3035] px-5 font-semibold text-white"
    >
      <Plus size={17} /> {children}
    </button>
  );
}

export function RemoveButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="shrink-0 text-sub hover:text-danger"
    >
      <Trash2 size={18} />
    </button>
  );
}

/** 배열에서 id 가 같은 항목만 바꾼 새 배열. */
export function patchItem<T extends { id: string }>(
  items: T[],
  id: string,
  patch: Partial<T>,
): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

type LinkContent = Omit<LinkItem, 'id'>;

function TagField({
  tags,
  onChange,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState(tags.join(', '));
  return (
    <Field label="강조 태그" hint="쉼표로 나누어 10개까지 적을 수 있습니다">
      <TextInput
        label="강조 태그"
        value={text}
        placeholder="신규, 마감 임박"
        onChange={(value) => {
          setText(value);
          onChange(
            value
              .split(',')
              .map((tag) => tag.trim().slice(0, 30))
              .filter(Boolean)
              .slice(0, 10),
          );
        }}
      />
    </Field>
  );
}

function PriceFields({
  data,
  set,
}: {
  data: LinkContent;
  set: (patch: Partial<LinkContent>) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="판매가격">
        <TextInput
          label="판매가격"
          maxLength={20}
          placeholder="29000"
          value={data.price}
          onChange={(price) => set({ price })}
        />
      </Field>
      <Field label="정가">
        <TextInput
          label="정가"
          maxLength={20}
          placeholder="39000"
          value={data.originalPrice}
          onChange={(originalPrice) => set({ originalPrice })}
        />
      </Field>
    </div>
  );
}

function LinkFields({
  data,
  set,
}: {
  data: LinkContent;
  set: (patch: Partial<LinkContent>) => void;
}) {
  return (
    <>
      <Field label="연결 URL" required>
        <div className="flex items-start gap-1.5">
          <TextInput
            label="연결 URL"
            type="url"
            placeholder="https://"
            value={data.url}
            onChange={(url) => set({ url })}
          />
          <ImageField value={data.image} onChange={(image) => set({ image })} />
        </div>
      </Field>
      <Field label="대표문구" required>
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="버튼에 보일 문구"
          value={data.title}
          onChange={(title) => set({ title })}
        />
      </Field>
    </>
  );
}

export function LinkForm({ block, set }: FormProps<Block<'link'>>) {
  return (
    <>
      <LinkFields data={block.data} set={set} />
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={block.data.layout}
          onChange={(layout) => set({ layout })}
          choices={[
            { id: 'small', name: '작은 카드', icon: <LayoutIcon kind="row" /> },
            {
              id: 'medium',
              name: '중간 카드',
              icon: <LayoutIcon kind="rowLarge" />,
            },
            { id: 'large', name: '큰 카드', icon: <LayoutIcon kind="card" /> },
          ]}
        />
      </Field>
      <Options>
        <TagField tags={block.data.tags} onChange={(tags) => set({ tags })} />
        <PriceFields data={block.data} set={set} />
      </Options>
    </>
  );
}

export function GroupForm({ block, set }: FormProps<Block<'group'>>) {
  const { items, title, layout, collapse } = block.data;
  const [open, setOpen] = useState<string | null>(null);
  const add = () => {
    const id = newId();
    set({
      items: [
        ...items,
        {
          id,
          url: '',
          title: '',
          image: '',
          tags: [],
          price: '',
          originalPrice: '',
        },
      ],
    });
    setOpen(id);
  };
  return (
    <>
      <Field label="대표 문구">
        <TextInput
          label="대표 문구"
          maxLength={200}
          placeholder="묶음 위에 보일 문구"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="링크 목록" required>
        <SortableList
          items={items}
          onChange={(next) => set({ items: next })}
          className="mb-3 flex flex-col gap-2"
        >
          {(item, handle, index) => {
            const patch = (value: Partial<LinkItem>) =>
              set({ items: patchItem(items, item.id, value) });
            return (
              <div className="rounded-[6px] border border-line bg-white">
                <div className="flex items-center gap-2 p-3">
                  {handle}
                  <button
                    type="button"
                    aria-expanded={open === item.id}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left text-sm font-semibold"
                    onClick={() => setOpen(open === item.id ? null : item.id)}
                  >
                    <span className="truncate">
                      {item.title || `${index + 1}번 링크`}
                    </span>
                    <ChevronDown
                      size={18}
                      className={open === item.id ? 'rotate-180' : ''}
                    />
                  </button>
                  <RemoveButton
                    label="링크 삭제"
                    onClick={() =>
                      set({ items: items.filter((i) => i.id !== item.id) })
                    }
                  />
                </div>
                {open === item.id && (
                  <div className="flex flex-col gap-4 border-t border-[#ECECF0] p-3">
                    <LinkFields data={item} set={patch} />
                    <PriceFields data={item} set={patch} />
                    <TagField
                      tags={item.tags}
                      onChange={(tags) => patch({ tags })}
                    />
                  </div>
                )}
              </div>
            );
          }}
        </SortableList>
        <AddButton onClick={add}>링크 추가</AddButton>
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'list', name: '기본', icon: <LayoutIcon kind="list" /> },
            { id: 'grid2', name: '2열', icon: <LayoutIcon kind="grid2" /> },
            { id: 'grid3', name: '3열', icon: <LayoutIcon kind="grid3" /> },
            {
              id: 'carousel1',
              name: '1캐러셀',
              icon: <LayoutIcon kind="carousel1" />,
            },
            {
              id: 'carousel2',
              name: '2캐러셀',
              icon: <LayoutIcon kind="carousel2" />,
            },
          ]}
        />
      </Field>
      <Options>
        <Field label="펼침 방식">
          <Segmented
            label="펼침 방식"
            value={collapse ? 'fold' : 'open'}
            onChange={(value) => set({ collapse: value === 'fold' })}
            choices={[
              { id: 'open', name: '전부 나열' },
              { id: 'fold', name: '접기 적용' },
            ]}
          />
        </Field>
      </Options>
    </>
  );
}

export function SnsForm({ block, set }: FormProps<Block<'sns'>>) {
  const { items } = block.data;
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState('');
  return (
    <>
      <SortableList
        items={items}
        onChange={(next) => set({ items: next })}
        className="flex flex-col gap-4"
      >
        {(item, handle) => {
          const channel = SNS_CHANNELS.find((c) => c.id === item.channel);
          return (
            <Field label={channel?.name ?? ''}>
              <div className="flex items-center gap-2">
                {handle}
                <SnsIcon channel={item.channel} size={24} />
                <TextInput
                  label={channel?.name ?? ''}
                  placeholder={
                    channel?.prefix ? '아이디 또는 주소' : 'https://'
                  }
                  value={item.value}
                  onChange={(value) =>
                    set({ items: patchItem(items, item.id, { value }) })
                  }
                />
                <RemoveButton
                  label={`${channel?.name} 삭제`}
                  onClick={() =>
                    set({ items: items.filter((i) => i.id !== item.id) })
                  }
                />
              </div>
            </Field>
          );
        }}
      </SortableList>
      <AddButton onClick={() => setPicking(true)}>SNS 추가</AddButton>
      {picking && (
        <Modal title="SNS 목록" onClose={() => setPicking(false)}>
          <div className="relative mb-4">
            <TextInput
              label="SNS 검색"
              placeholder="채널 이름 검색"
              value={query}
              onChange={setQuery}
            />
            <Search size={18} className="absolute right-3 top-3.5 text-sub" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SNS_CHANNELS.filter((c) =>
              c.name.toLowerCase().includes(query.trim().toLowerCase()),
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                className="flex items-center gap-3 rounded-[8px] p-3 text-left text-sm font-semibold hover:bg-[#F3F4F7]"
                onClick={() => {
                  set({
                    items: [
                      ...items,
                      { id: newId(), channel: c.id, value: '' },
                    ],
                  });
                  setPicking(false);
                }}
              >
                <SnsIcon channel={c.id} size={26} /> {c.name}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}

export function ContactForm({ block, set }: FormProps<Block<'contact'>>) {
  const { items } = block.data;
  const add = (kind: 'phone' | 'email') =>
    set({ items: [...items, { id: newId(), kind, label: '', value: '' }] });
  return (
    <>
      <SortableList
        items={items}
        onChange={(next) => set({ items: next })}
        className="flex flex-col gap-4"
      >
        {(item, handle) => (
          <Field label={item.kind === 'phone' ? '전화번호' : '이메일'}>
            <div className="flex items-center gap-2">
              {handle}
              <div className="w-[130px] shrink-0">
                <TextInput
                  label="이름표"
                  maxLength={50}
                  placeholder="이름표"
                  value={item.label}
                  onChange={(label) =>
                    set({ items: patchItem(items, item.id, { label }) })
                  }
                />
              </div>
              <TextInput
                label={item.kind === 'phone' ? '전화번호' : '이메일'}
                type={item.kind === 'phone' ? 'tel' : 'email'}
                maxLength={200}
                placeholder={
                  item.kind === 'phone' ? '010-0000-0000' : 'name@example.com'
                }
                value={item.value}
                onChange={(value) =>
                  set({ items: patchItem(items, item.id, { value }) })
                }
              />
              <RemoveButton
                label="연락처 삭제"
                onClick={() =>
                  set({ items: items.filter((i) => i.id !== item.id) })
                }
              />
            </div>
          </Field>
        )}
      </SortableList>
      <div className="flex flex-wrap justify-center gap-2">
        <AddButton onClick={() => add('phone')}>전화번호 추가</AddButton>
        <AddButton onClick={() => add('email')}>이메일 추가</AddButton>
      </div>
    </>
  );
}
