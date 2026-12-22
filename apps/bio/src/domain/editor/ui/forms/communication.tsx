'use client';

import clsx from 'clsx';
import { Check, Download } from 'lucide-react';
import { useState } from 'react';
import { type Block, newId } from '@/common/doc/schema';
import { DateHour, nowKst } from '@/common/ui/DateHour';
import {
  CheckBox,
  ChoiceCards,
  Field,
  ImageField,
  Options,
  TextArea,
  TextInput,
} from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';
import {
  formatPeriod,
  saveCalendarImage,
} from '@/common/viewer/blocks/calendar';
import { LayoutIcon } from '../LayoutIcon';
import { CollectField } from './content';
import {
  AddButton,
  type FormProps,
  ItemRows,
  ModalActions,
  saveItem,
} from './links';
import { UrlField } from './UrlField';

type InquiryItem = Block<'inquiry'>['data']['items'][number];
type ScheduleItem = Block<'schedule'>['data']['items'][number];

function InquiryModal({
  item,
  isNew,
  onSave,
  onClose,
}: {
  item: InquiryItem;
  isNew: boolean;
  onSave: (item: InquiryItem) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const [form, setForm] = useState(Boolean(item.template));
  return (
    <Modal title={isNew ? '문의목록 추가' : '문의목록 수정'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="제목" required>
          <TextInput
            label="문의 제목"
            maxLength={200}
            placeholder="예: 제휴 문의"
            value={draft.title}
            onChange={(title) => setDraft({ ...draft, title })}
          />
        </Field>
        <CheckBox checked={form} onChange={setForm}>
          문의 양식 만들기
        </CheckBox>
        {form && (
          <TextArea
            label="문의 양식"
            rows={5}
            placeholder="방문자의 내용 칸에 미리 채워 둘 글을 적어 주세요"
            value={draft.template}
            onChange={(template) => setDraft({ ...draft, template })}
          />
        )}
      </div>
      <ModalActions
        action="확인"
        disabled={!draft.title.trim()}
        onCancel={onClose}
        onConfirm={() =>
          onSave({ ...draft, template: form ? draft.template : '' })
        }
      />
    </Modal>
  );
}

export function InquiryForm({ block, set }: FormProps<Block<'inquiry'>>) {
  const { title, button, items, collect } = block.data;
  const [editing, setEditing] = useState<InquiryItem | null>(null);
  return (
    <>
      <Field label="대표문구" required>
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="궁금한 점을 남겨 달라고 적어 보세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="버튼 문구">
        <TextInput
          label="버튼 문구"
          maxLength={50}
          placeholder="문의하기"
          value={button}
          onChange={(value) => set({ button: value })}
        />
      </Field>
      <div>
        <ItemRows
          items={items}
          name="문의"
          onEdit={setEditing}
          onChange={(next) => set({ items: next })}
        />
        {items.length < 20 && (
          <AddButton
            onClick={() => setEditing({ id: newId(), title: '', template: '' })}
          >
            문의목록 추가
          </AddButton>
        )}
      </div>
      <CollectField
        value={collect}
        onChange={(value) => set({ collect: value })}
      />
      {editing && (
        <InquiryModal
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

function ScheduleItemModal({
  item,
  isNew,
  onSave,
  onClose,
}: {
  item: ScheduleItem;
  isNew: boolean;
  onSave: (item: ScheduleItem) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const set = (patch: Partial<ScheduleItem>) =>
    setDraft({ ...draft, ...patch });
  return (
    <Modal title={isNew ? '일정 추가' : '일정 수정'} onClose={onClose}>
      <div className="flex flex-col gap-5">
        <Field label="일정명" required>
          <TextInput
            label="일정명"
            maxLength={200}
            placeholder="어떤 일정인지 적어 주세요"
            value={draft.title}
            onChange={(title) => set({ title })}
          />
        </Field>
        <Field label="시작 날짜" required>
          <DateHour
            label="시작"
            value={draft.start}
            onChange={(start) =>
              set({
                start,
                end: draft.end && draft.end < start ? start : draft.end,
              })
            }
          />
        </Field>
        <Field label="종료 날짜" required>
          <DateHour
            label="종료"
            value={draft.end}
            onChange={(end) =>
              set({ end: end < draft.start ? draft.start : end })
            }
          />
        </Field>
        <Field label="연결 링크">
          <div className="flex items-start gap-[5px]">
            <UrlField
              label="연결 링크"
              value={draft.url}
              onChange={(url) => set({ url })}
            />
            <ImageField
              value={draft.image}
              onChange={(image) => set({ image })}
            />
          </div>
        </Field>
      </div>
      <button
        type="button"
        disabled={!draft.title.trim() || !draft.start}
        onClick={() => onSave(draft)}
        className="mt-6 h-[46px] w-full rounded-[5px] bg-black font-semibold text-white disabled:text-white/40"
      >
        저장하기
      </button>
    </Modal>
  );
}

const SCHEDULE_LAYOUTS = [
  { id: 'calendar', name: '캘린더 + 리스트', kind: 'calendar' },
  { id: 'card', name: '대표 카드', kind: 'featured' },
  { id: 'list', name: '리스트', kind: 'bullets' },
] as const;

export function ScheduleForm({ block, set }: FormProps<Block<'schedule'>>) {
  const { title, items, layout } = block.data;
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const saveImage = () => {
    const first = items
      .map((i) => i.start)
      .filter(Boolean)
      .sort()[0];
    const [year, month] = (first || new Date().toISOString())
      .split('-')
      .map(Number);
    saveCalendarImage(title, items, { year, month });
  };
  return (
    <>
      <Field label="대표문구">
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="달력 위에 보일 문구를 적어 주세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="일정 목록" required>
        <ItemRows
          items={items}
          name="일정"
          image={(item) => item.image}
          detail={formatPeriod}
          onEdit={setEditing}
          onChange={(next) => set({ items: next })}
        />
        <AddButton
          onClick={() =>
            setEditing({
              id: newId(),
              title: '',
              start: nowKst(),
              end: nowKst(1),
              url: '',
              image: '',
            })
          }
        >
          일정 추가
        </AddButton>
      </Field>
      <Options defaultOpen>
        <Field label="레이아웃">
          <div
            role="radiogroup"
            aria-label="레이아웃"
            className="grid grid-cols-3 gap-3"
          >
            {SCHEDULE_LAYOUTS.map(({ id, name, kind }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={layout === id}
                onClick={() => set({ layout: id })}
                className={clsx(
                  'relative flex h-[100px] flex-col items-center justify-center gap-1 rounded-[10px] border text-xs font-semibold',
                  layout === id
                    ? 'border-black text-black'
                    : 'border-transparent bg-[#F6F6F8] text-sub',
                )}
              >
                {layout === id && (
                  <span className="absolute left-2 top-2 rounded-full bg-black p-1 text-white">
                    <Check size={10} strokeWidth={4} />
                  </span>
                )}
                <span className={layout === id ? 'text-sub' : 'text-[#CDCED9]'}>
                  <LayoutIcon kind={kind} />
                </span>
                {name}
              </button>
            ))}
          </div>
        </Field>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={saveImage}
            disabled={!items.length}
            className="flex h-10 shrink-0 items-center gap-2 rounded-[5px] border border-line px-3.5 text-sm font-semibold disabled:opacity-40"
          >
            <Download size={16} /> 달력 이미지로 저장
          </button>
          <span className="text-xs text-sub">
            SNS에 올릴 수 있는 그림으로 받습니다
          </span>
        </div>
      </Options>
      {editing && (
        <ScheduleItemModal
          item={editing}
          isNew={!items.some((i) => i.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(item) => {
            set({ items: saveItem(items, item).slice(0, 100) });
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

export function CustomerForm({ block, set }: FormProps<Block<'customer'>>) {
  const { title, description, collect } = block.data;
  return (
    <>
      <Field label="대표문구" required>
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="새 소식을 받아 보라고 적어 보세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="상세문구">
        <TextArea
          label="상세문구"
          maxLength={2000}
          placeholder="왜 연락처를 받는지 적어 주세요"
          value={description}
          onChange={(value) => set({ description: value })}
        />
      </Field>
      <CollectField
        value={collect}
        onChange={(value) => set({ collect: value })}
      />
    </>
  );
}

export function NoticeForm({ block, set }: FormProps<Block<'notice'>>) {
  const { text, url, layout } = block.data;
  return (
    <>
      <Field label="대표문구" required>
        <TextArea
          label="대표문구"
          maxLength={500}
          placeholder="알릴 내용을 적어 주세요"
          value={text}
          onChange={(value) => set({ text: value })}
        />
      </Field>
      <Field label="연결 URL">
        <UrlField
          label="연결 URL"
          value={url}
          onChange={(value) => set({ url: value })}
        />
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'line', name: '한줄형', icon: <LayoutIcon kind="bar" /> },
            { id: 'popup', name: '팝업형', icon: <LayoutIcon kind="popup" /> },
          ]}
        />
      </Field>
    </>
  );
}

export function SearchForm({ block, set }: FormProps<Block<'search'>>) {
  return (
    <Field
      label="가이드 문구"
      hint="방문자가 적은 단어가 들어 있는 블럭만 남깁니다"
    >
      <TextInput
        label="가이드 문구"
        maxLength={100}
        placeholder="비워 두면 검색이라고 보입니다"
        value={block.data.placeholder}
        onChange={(placeholder) => set({ placeholder })}
      />
    </Field>
  );
}

export function GuestbookForm({ block, set }: FormProps<Block<'guestbook'>>) {
  return (
    <Field
      label="대표문구"
      required
      hint="답글과 삭제는 관리 탭에서 할 수 있습니다"
    >
      <div className="flex items-start gap-[5px]">
        <TextInput
          label="대표문구"
          maxLength={200}
          value={block.data.title}
          onChange={(title) => set({ title })}
        />
        <ImageField
          value={block.data.image}
          onChange={(image) => set({ image })}
        />
      </div>
    </Field>
  );
}
