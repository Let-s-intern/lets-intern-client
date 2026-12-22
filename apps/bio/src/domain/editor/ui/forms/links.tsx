'use client';

import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { FaTrash } from 'react-icons/fa6';
import { LogoMark } from '@/common/brand/Logo';
import { type FeedItem, scheduleOf } from '@/common/doc/feed';
import { type Block, type LinkItem, newId } from '@/common/doc/schema';
import { SNS_CHANNELS } from '@/common/doc/sns';
import {
  ChoiceCards,
  Field,
  ImageField,
  Options,
  Segmented,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';
import { SortableList } from '@/common/ui/SortableList';
import { SnsIcon } from '@/common/viewer/SnsIcon';
import { useEditor } from '../../hooks/useEditor';
import { LayoutIcon } from '../LayoutIcon';
import { FeedPicker, periodText } from './feed';
import { UrlField } from './UrlField';

export interface FormProps<T extends Block> {
  block: T;
  /** 블럭 내용의 일부를 바꾼다 */
  set: (patch: Partial<T['data']>) => void;
}

export const addButtonClass =
  'mx-auto flex h-[46px] min-w-[240px] items-center justify-center rounded-[5px] bg-black px-5 text-base font-semibold text-white hover:bg-[#2F3035]';

export function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={addButtonClass}>
      + {children}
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
      className="shrink-0 px-0.5 text-black hover:text-danger"
    >
      <FaTrash size={15} />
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

/** 같은 id 가 있으면 바꾸고, 없으면 뒤에 붙인다. */
export function saveItem<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
}

/** 창에서 입력한 항목의 한 줄 목록. 누르면 다시 열어 고친다. */
export function ItemRows<T extends { id: string; title: string }>({
  items,
  name,
  image,
  detail,
  onEdit,
  onChange,
}: {
  items: T[];
  name: string;
  image?: (item: T) => string;
  detail?: (item: T) => string;
  onEdit: (item: T) => void;
  onChange: (items: T[]) => void;
}) {
  if (!items.length) return null;
  return (
    <SortableList
      items={items}
      onChange={onChange}
      className="mb-3 flex flex-col gap-2"
    >
      {(item, handle) => (
        <div className="flex h-[54px] items-center gap-2 rounded-[5px] border border-line bg-white px-2.5">
          {handle}
          {image?.(item) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image(item)}
              alt=""
              className="size-9 shrink-0 rounded-[4px] object-cover"
            />
          )}
          <button
            type="button"
            className="flex h-full min-w-0 flex-1 flex-col items-start justify-center text-left"
            onClick={() => onEdit(item)}
          >
            <span className="max-w-full truncate text-sm font-semibold">
              {item.title || '제목 없음'}
            </span>
            {detail && (
              <span className="max-w-full truncate text-xs text-sub">
                {detail(item)}
              </span>
            )}
          </button>
          <RemoveButton
            label={`${name} 삭제`}
            onClick={() => onChange(items.filter((i) => i.id !== item.id))}
          />
        </div>
      )}
    </SortableList>
  );
}

/** 창 아래쪽 취소, 확인 버튼. */
export function ModalActions({
  action,
  disabled,
  onCancel,
  onConfirm,
}: {
  action: string;
  disabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-[6px] text-base font-semibold">
      <button
        type="button"
        onClick={onCancel}
        className="h-[46px] rounded-[5px] border border-sub"
      >
        취소
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onConfirm}
        className="h-[46px] rounded-[5px] bg-accent text-white disabled:text-white/50"
      >
        {action}
      </button>
    </div>
  );
}

type LinkContent = Omit<LinkItem, 'id'>;

function TagField({
  tags,
  onChange,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState('');
  const add = () => {
    const tag = text.trim().slice(0, 30);
    if (tag && !tags.includes(tag)) onChange([...tags, tag].slice(0, 10));
    setText('');
  };
  return (
    <Field label="강조 태그" hint="10개까지 넣을 수 있습니다">
      <div className="flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-[5px] border border-[#8B8D9C] px-2 py-1.5">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-label={`${tag} 태그 삭제`}
            onClick={() => onChange(tags.filter((t) => t !== tag))}
            className="flex h-8 items-center gap-1 rounded-[4px] bg-black px-2 text-sm font-semibold text-white"
          >
            {tag} <span aria-hidden>×</span>
          </button>
        ))}
        <input
          value={text}
          maxLength={30}
          aria-label="강조 태그"
          placeholder="입력하고 엔터를 누르면 추가됩니다"
          className="h-8 min-w-[120px] flex-1 px-1 font-medium outline-none placeholder:text-[#C4C5D0]"
          onChange={(e) => setText(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            // 한글을 조합하는 중의 엔터는 글자 확정이다
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            add();
          }}
        />
      </div>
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
    <div className="grid grid-cols-2 gap-[6px]">
      <Field label="판매가격" hint="버튼에 함께 보일 가격입니다">
        <TextInput
          label="판매가격"
          maxLength={20}
          suffix="원"
          value={data.price}
          onChange={(price) => set({ price })}
        />
      </Field>
      <Field label="정가" hint="판매가격보다 크면 할인율이 표시됩니다">
        <TextInput
          label="정가"
          maxLength={20}
          suffix="원"
          value={data.originalPrice}
          onChange={(originalPrice) => set({ originalPrice })}
        />
      </Field>
    </div>
  );
}

export function LinkForm({ block, set }: FormProps<Block<'link'>>) {
  const { data } = block;
  const { updateBlock } = useEditor();
  const [picking, setPicking] = useState(false);
  const [notice, setNotice] = useState('');

  const load = (item: FeedItem) => {
    const period = periodText(item);
    updateBlock(block.id, (draft) => {
      Object.assign(draft.data, {
        url: item.url,
        title: item.title,
        image: item.image,
        layout: 'large',
        // 남은 날짜는 저장해 두면 틀려지므로 넣지 않는다
        tags: period ? [] : item.tags,
        price: '',
        originalPrice: '',
      });
      draft.schedule = scheduleOf(item);
    });
    setNotice(period && `신청기간에만 보이게 예약했습니다. ${period}`);
    setPicking(false);
  };
  return (
    <>
      <div>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[5px] bg-[#EEEFFE] text-sm font-semibold text-[#4D55F5]"
        >
          <LogoMark size={18} /> 렛츠커리어에서 불러오기
        </button>
        {notice && (
          <p role="status" className="mt-1.5 text-xs font-medium text-accent">
            {notice}
          </p>
        )}
      </div>
      {picking && (
        <FeedPicker onPick={load} onClose={() => setPicking(false)} />
      )}
      <Field label="연결 URL" required>
        <div className="flex items-start gap-[5px]">
          <UrlField
            label="연결 URL"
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
          placeholder="버튼에 보일 문구를 적어 주세요"
          value={data.title}
          onChange={(title) => set({ title })}
        />
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={data.layout}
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
        <TagField tags={data.tags} onChange={(tags) => set({ tags })} />
        <PriceFields data={data} set={set} />
      </Options>
    </>
  );
}

const emptyLink = (): LinkItem => ({
  id: newId(),
  url: '',
  title: '',
  image: '',
  tags: [],
  price: '',
  originalPrice: '',
});

function LinkModal({
  item,
  isNew,
  onSave,
  onClose,
}: {
  item: LinkItem;
  isNew: boolean;
  onSave: (item: LinkItem) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const set = (patch: Partial<LinkItem>) => setDraft({ ...draft, ...patch });
  return (
    <Modal title={isNew ? '링크 추가' : '링크 수정'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="연결 URL" required>
          <UrlField
            label="연결 URL"
            value={draft.url}
            onChange={(url) => set({ url })}
          />
        </Field>
        <Field label="대표문구" required>
          <TextInput
            label="대표문구"
            maxLength={200}
            placeholder="버튼에 보일 문구를 적어 주세요"
            value={draft.title}
            onChange={(title) => set({ title })}
          />
        </Field>
        <PriceFields data={draft} set={set} />
        <Field label="이미지">
          <UploadButton
            label="링크 이미지 올리기"
            className="flex size-[100px] items-center justify-center overflow-hidden rounded-[5px] border border-sub text-sub"
            onUpload={([file]) => set({ image: file.src })}
          >
            {draft.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={draft.image}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <Plus size={18} />
            )}
          </UploadButton>
          {draft.image && (
            <button
              type="button"
              className="mt-1 text-xs text-sub underline"
              onClick={() => set({ image: '' })}
            >
              이미지 지우기
            </button>
          )}
        </Field>
        <TagField tags={draft.tags} onChange={(tags) => set({ tags })} />
      </div>
      <ModalActions
        action={isNew ? '추가' : '저장'}
        disabled={!draft.url.trim() || !draft.title.trim()}
        onCancel={onClose}
        onConfirm={() => onSave(draft)}
      />
    </Modal>
  );
}

export function GroupForm({ block, set }: FormProps<Block<'group'>>) {
  const { items, title, layout, collapse } = block.data;
  const [editing, setEditing] = useState<LinkItem | null>(null);
  return (
    <>
      <Field label="대표 문구">
        <TextInput
          label="대표 문구"
          maxLength={200}
          placeholder="링크 묶음 위에 보일 문구를 적어 주세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="링크 목록" required>
        <ItemRows
          items={items}
          name="링크"
          image={(item) => item.image}
          detail={(item) => item.url}
          onEdit={setEditing}
          onChange={(next) => set({ items: next })}
        />
        <AddButton onClick={() => setEditing(emptyLink())}>링크 추가</AddButton>
      </Field>
      <Options defaultOpen>
        <Field label="레이아웃">
          <ChoiceCards
            label="레이아웃"
            value={layout}
            onChange={(value) => set({ layout: value })}
            choices={[
              {
                id: 'list',
                name: '기본 배치',
                icon: <LayoutIcon kind="list" />,
              },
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
        <Field label="링크 나열">
          <Segmented
            label="링크 나열"
            value={collapse ? 'fold' : 'open'}
            onChange={(value) => set({ collapse: value === 'fold' })}
            choices={[
              { id: 'open', name: '전부 나열' },
              { id: 'fold', name: '접기 적용' },
            ]}
          />
        </Field>
      </Options>
      {editing && (
        <LinkModal
          item={editing}
          isNew={!items.some((i) => i.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(item) => {
            set({ items: saveItem(items, item) });
            setEditing(null);
          }}
        />
      )}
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
        className="flex flex-col gap-[14px]"
      >
        {(item, handle) => {
          const channel = SNS_CHANNELS.find((c) => c.id === item.channel);
          return (
            <div className="flex items-center gap-2.5">
              {handle}
              <SnsIcon channel={item.channel} size={24} />
              <TextInput
                label={channel?.name ?? ''}
                placeholder={
                  channel?.prefix
                    ? `${channel.name} 주소 또는 아이디`
                    : `${channel?.name ?? ''} 주소`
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
          );
        }}
      </SortableList>
      <AddButton onClick={() => setPicking(true)}>SNS 추가</AddButton>
      {picking && (
        <Modal title="SNS 목록" onClose={() => setPicking(false)}>
          <div className="flex h-[min(530px,55vh)] flex-col gap-[5px] overflow-y-auto">
            {SNS_CHANNELS.filter((c) =>
              c.name.toLowerCase().includes(query.trim().toLowerCase()),
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                className="flex h-10 shrink-0 items-center gap-6 rounded-[5px] border border-line px-8 text-left text-sm font-semibold hover:border-black"
                onClick={() => {
                  set({
                    items: [
                      ...items,
                      { id: newId(), channel: c.id, value: '' },
                    ],
                  });
                  setPicking(false);
                  setQuery('');
                }}
              >
                <SnsIcon channel={c.id} size={24} /> {c.name}
              </button>
            ))}
          </div>
          <div className="relative mt-2">
            <TextInput
              label="SNS 검색"
              placeholder="채널 이름으로 찾기"
              value={query}
              onChange={setQuery}
            />
            <Search size={18} className="absolute right-3 top-3.5 text-sub" />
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
        className="flex flex-col gap-[14px]"
      >
        {(item, handle) => (
          <div className="flex items-center gap-2.5">
            {handle}
            <SnsIcon channel={item.kind} size={20} />
            <div className="w-[110px] shrink-0">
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
              placeholder={item.kind === 'phone' ? '전화번호' : '이메일 주소'}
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
        )}
      </SortableList>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => add('phone')}
          className={addButtonClass.replace('mx-auto', '')}
        >
          + 연락처 추가
        </button>
        <button
          type="button"
          onClick={() => add('email')}
          className={addButtonClass.replace('mx-auto', '')}
        >
          + 이메일 추가
        </button>
      </div>
    </>
  );
}
