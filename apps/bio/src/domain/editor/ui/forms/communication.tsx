'use client';

import { type Block, newId } from '@/common/doc/schema';
import {
  ChoiceCards,
  Field,
  ImageField,
  TextArea,
  TextInput,
} from '@/common/ui/form';
import { SortableList } from '@/common/ui/SortableList';
import { saveCalendarImage } from '@/common/viewer/blocks/calendar';
import { LayoutIcon } from '../LayoutIcon';
import { CollectField } from './content';
import { AddButton, type FormProps, patchItem, RemoveButton } from './links';

export function InquiryForm({ block, set }: FormProps<Block<'inquiry'>>) {
  const { title, button, items, collect } = block.data;
  return (
    <>
      <Field label="대표문구" required>
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="무엇이든 물어보세요"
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
      <Field label="문의 목록" hint="넣어 두면 방문자가 문의 종류를 고릅니다">
        <SortableList
          items={items}
          onChange={(next) => set({ items: next })}
          className="mb-3 flex flex-col gap-2"
        >
          {(item, handle) => (
            <div className="flex flex-col gap-2 rounded-[6px] border border-line bg-white p-3">
              <div className="flex items-center gap-2">
                {handle}
                <TextInput
                  label="문의 제목"
                  maxLength={200}
                  placeholder="문의 제목"
                  value={item.title}
                  onChange={(value) =>
                    set({ items: patchItem(items, item.id, { title: value }) })
                  }
                />
                <RemoveButton
                  label="문의 삭제"
                  onClick={() =>
                    set({ items: items.filter((i) => i.id !== item.id) })
                  }
                />
              </div>
              <TextArea
                label="문의 양식"
                placeholder="문의 양식 (방문자의 내용 칸에 미리 채워집니다)"
                value={item.template}
                onChange={(template) =>
                  set({ items: patchItem(items, item.id, { template }) })
                }
              />
            </div>
          )}
        </SortableList>
        <AddButton
          onClick={() =>
            set({
              items: [...items, { id: newId(), title: '', template: '' }].slice(
                0,
                20,
              ),
            })
          }
        >
          문의 추가
        </AddButton>
      </Field>
      <CollectField
        value={collect}
        onChange={(value) => set({ collect: value })}
      />
    </>
  );
}

export function ScheduleForm({ block, set }: FormProps<Block<'schedule'>>) {
  const { title, items, layout } = block.data;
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
          placeholder="달력 위에 보일 문구"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="일정 목록" required>
        <SortableList
          items={items}
          onChange={(next) => set({ items: next })}
          className="mb-3 flex flex-col gap-2"
        >
          {(item, handle) => {
            const patch = (value: Partial<typeof item>) =>
              set({ items: patchItem(items, item.id, value) });
            return (
              <div className="flex flex-col gap-2 rounded-[6px] border border-line bg-white p-3">
                <div className="flex items-center gap-2">
                  {handle}
                  <TextInput
                    label="일정명"
                    maxLength={200}
                    placeholder="일정명"
                    value={item.title}
                    onChange={(value) => patch({ title: value })}
                  />
                  <RemoveButton
                    label="일정 삭제"
                    onClick={() =>
                      set({ items: items.filter((i) => i.id !== item.id) })
                    }
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Field label="시작">
                    <TextInput
                      label="시작 일시"
                      type="datetime-local"
                      value={item.start}
                      onChange={(start) =>
                        patch({
                          start,
                          end: item.end && item.end < start ? start : item.end,
                        })
                      }
                    />
                  </Field>
                  <Field label="종료">
                    <TextInput
                      label="종료 일시"
                      type="datetime-local"
                      value={item.end}
                      onChange={(end) =>
                        patch({
                          end: end && end < item.start ? item.start : end,
                        })
                      }
                    />
                  </Field>
                </div>
                <div className="flex items-start gap-1.5">
                  <TextInput
                    label="연결 링크"
                    type="url"
                    placeholder="연결 링크 https://"
                    value={item.url}
                    onChange={(url) => patch({ url })}
                  />
                  <ImageField
                    value={item.image}
                    onChange={(image) => patch({ image })}
                  />
                </div>
              </div>
            );
          }}
        </SortableList>
        <AddButton
          onClick={() =>
            set({
              items: [
                ...items,
                {
                  id: newId(),
                  title: '',
                  start: '',
                  end: '',
                  url: '',
                  image: '',
                },
              ],
            })
          }
        >
          일정 추가
        </AddButton>
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            {
              id: 'calendar',
              name: '캘린더 + 리스트',
              icon: <LayoutIcon kind="calendar" />,
            },
            { id: 'card', name: '대표 카드', icon: <LayoutIcon kind="card" /> },
            { id: 'list', name: '리스트', icon: <LayoutIcon kind="list" /> },
          ]}
        />
      </Field>
      <button
        type="button"
        onClick={saveImage}
        disabled={!items.length}
        className="self-start rounded-[5px] border border-line px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
      >
        달력 이미지로 저장
      </button>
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
          placeholder="소식을 받아보세요"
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
          rows={2}
          maxLength={500}
          placeholder="알릴 내용"
          value={text}
          onChange={(value) => set({ text: value })}
        />
      </Field>
      <Field label="연결 URL">
        <TextInput
          label="연결 URL"
          type="url"
          placeholder="https://"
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
        placeholder="검색"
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
      <div className="flex items-start gap-1.5">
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
