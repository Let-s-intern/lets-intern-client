'use client';

import clsx from 'clsx';
import { AlignCenter, AlignLeft, AlignRight, Plus, X } from 'lucide-react';
import { useId } from 'react';
import { type Block, type Collect, newId } from '@/common/doc/schema';
import {
  CheckBox,
  ChoiceCards,
  ColorPicker,
  Field,
  ImageField,
  Options,
  Segmented,
  SwitchRow,
  TextArea,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import { Select } from '@/common/ui/Select';
import { SortableList } from '@/common/ui/SortableList';
import { FONTS } from '@/common/viewer/theme';
import { LayoutIcon } from '../LayoutIcon';
import {
  AddButton,
  addButtonClass,
  type FormProps,
  patchItem,
  RemoveButton,
} from './links';
import { UrlField } from './UrlField';

const FONT_OPTIONS = [
  { id: '', name: '페이지 설정' },
  ...FONTS.map(({ id, name }) => ({ id, name })),
];

const SIZES = [
  { id: 's', name: '소' },
  { id: 'm', name: '중' },
  { id: 'l', name: '대' },
] as const;

export function SizeField({
  value,
  onChange,
}: {
  value: 's' | 'm' | 'l';
  onChange: (value: 's' | 'm' | 'l') => void;
}) {
  return (
    <Field label="글자 크기">
      <Segmented
        label="글자 크기"
        value={value}
        choices={SIZES}
        onChange={onChange}
      />
    </Field>
  );
}

export function CollectField({
  value,
  onChange,
}: {
  value: Collect;
  onChange: (value: Collect) => void;
}) {
  return (
    <Options defaultOpen>
      <Field label="수집 고객정보">
        <div className="flex gap-9">
          <CheckBox
            checked={value.email}
            onChange={(email) => onChange({ ...value, email })}
          >
            이메일
          </CheckBox>
          <CheckBox
            checked={value.phone}
            onChange={(phone) => onChange({ ...value, phone })}
          >
            휴대폰번호
          </CheckBox>
          <CheckBox
            checked={value.name}
            onChange={(name) => onChange({ ...value, name })}
          >
            이름
          </CheckBox>
        </div>
      </Field>
    </Options>
  );
}

function UrlList({
  items,
  placeholder,
  onChange,
}: {
  items: { id: string; url: string }[];
  placeholder: string;
  onChange: (items: { id: string; url: string }[]) => void;
}) {
  if (!items.length) return null;
  return (
    <SortableList
      items={items}
      onChange={onChange}
      className="mb-[14px] flex flex-col gap-2"
    >
      {(item, handle) => (
        <div className="flex items-center gap-2.5">
          {handle}
          <TextInput
            label="URL"
            type="url"
            placeholder={placeholder}
            value={item.url}
            onChange={(url) => onChange(patchItem(items, item.id, { url }))}
          />
          <RemoveButton
            label="URL 삭제"
            onClick={() => onChange(items.filter((i) => i.id !== item.id))}
          />
        </div>
      )}
    </SortableList>
  );
}

export function VideoForm({ block, set }: FormProps<Block<'video'>>) {
  const { items, layout, autoplay } = block.data;
  return (
    <>
      <Field label="동영상 주소">
        <UrlList
          items={items}
          placeholder="유튜브, 비메오, 틱톡 영상 주소"
          onChange={(next) => set({ items: next })}
        />
        <AddButton
          onClick={() => set({ items: [...items, { id: newId(), url: '' }] })}
        >
          동영상 추가
        </AddButton>
      </Field>
      <Options defaultOpen>
        <Field label="레이아웃">
          <ChoiceCards
            label="레이아웃"
            value={layout}
            onChange={(value) => set({ layout: value })}
            choices={[
              {
                id: 'basic',
                name: '기본 배치',
                icon: <LayoutIcon kind="single" />,
              },
              {
                id: 'carousel',
                name: '캐러셀',
                icon: <LayoutIcon kind="carousel1" />,
              },
              {
                id: 'grid2',
                name: '2열 배치',
                icon: <LayoutIcon kind="free" />,
              },
            ]}
          />
        </Field>
        <SwitchRow
          label="자동 재생(무음)"
          checked={autoplay}
          onChange={(value) => set({ autoplay: value })}
        />
      </Options>
    </>
  );
}

const ALIGNS = [
  { id: 'left', label: '왼쪽 정렬', Icon: AlignLeft },
  { id: 'center', label: '가운데 정렬', Icon: AlignCenter },
  { id: 'right', label: '오른쪽 정렬', Icon: AlignRight },
] as const;

export function TextForm({ block, set }: FormProps<Block<'text'>>) {
  const { title, body, layout, align, size, color, font } = block.data;
  return (
    <>
      <Field label="대표문구">
        <TextArea
          label="대표문구"
          maxLength={500}
          placeholder="제목을 자유롭게 적어 주세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="상세문구">
        <TextArea
          label="상세문구"
          maxLength={5000}
          placeholder="자세한 내용을 적어 주세요"
          value={body}
          onChange={(value) => set({ body: value })}
        />
      </Field>
      <Options defaultOpen>
        <Field label="레이아웃">
          <ChoiceCards
            label="레이아웃"
            value={layout}
            onChange={(value) => set({ layout: value })}
            choices={[
              {
                id: 'basic',
                name: '기본 나열형',
                icon: <LayoutIcon kind="lines" />,
              },
              {
                id: 'toggle',
                name: '토글 접기형',
                icon: <LayoutIcon kind="toggle" />,
              },
            ]}
          />
        </Field>
        <Field label="정렬">
          <Segmented
            label="정렬"
            value={align}
            onChange={(value) => set({ align: value })}
            choices={ALIGNS.map(({ id, label, Icon }) => ({
              id,
              name: '',
              icon: <Icon size={18} aria-label={label} role="img" />,
            }))}
          />
        </Field>
        <SizeField value={size} onChange={(value) => set({ size: value })} />
        <Field label="폰트">
          <Select
            label="폰트"
            value={font}
            options={FONT_OPTIONS}
            onChange={(value) => set({ font: value })}
          />
        </Field>
        <Field label="글자색">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={!color}
              onClick={() => set({ color: '' })}
              className={clsx(
                'h-12 rounded-[8px] border text-sm font-semibold',
                color ? 'border-line text-sub' : 'border-black',
              )}
            >
              페이지 설정
            </button>
            <ColorPicker
              label="글자색 직접 선택"
              value={color || '#4D55F5'}
              className={clsx(
                'flex h-12 items-center justify-center gap-2 rounded-[8px] border !bg-none text-sm font-semibold',
                color ? 'border-black' : 'border-line text-sub',
              )}
              onChange={(value) => set({ color: value })}
            >
              <span
                className="size-5 rounded-full border border-black/10"
                style={{ background: color || '#4D55F5' }}
              />
              직접 선택
            </ColorPicker>
          </div>
        </Field>
      </Options>
    </>
  );
}

export function GalleryForm({ block, set }: FormProps<Block<'gallery'>>) {
  const { images, layout, url, slide, keepRatio } = block.data;
  return (
    <>
      <Field
        label="이미지"
        required
        hint="30장까지 넣을 수 있습니다. 끌어서 순서를 바꿉니다"
      >
        <SortableList
          grid
          items={images}
          onChange={(next) => set({ images: next })}
          className="grid grid-cols-[repeat(auto-fill,100px)] gap-[6px]"
          after={
            images.length < 30 && (
              <UploadButton
                label="이미지 추가"
                multiple
                className="flex size-[100px] items-center justify-center rounded-[5px] border border-sub text-sub"
                onUpload={(files) =>
                  set({
                    images: [
                      ...images,
                      ...files.map(({ src }) => ({ id: newId(), src })),
                    ].slice(0, 30),
                  })
                }
              >
                <Plus size={18} />
              </UploadButton>
            )
          }
        >
          {(item, handle) => (
            <div className="relative size-[100px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt=""
                className="size-full rounded-[5px] object-cover"
              />
              <span className="rounded absolute left-1 top-1 bg-white/90 p-0.5">
                {handle}
              </span>
              <button
                type="button"
                aria-label="이미지 삭제"
                onClick={() =>
                  set({ images: images.filter((i) => i.id !== item.id) })
                }
                className="absolute right-1 top-1 rounded-full bg-black p-1 text-white"
              >
                <X size={13} />
              </button>
            </div>
          )}
        </SortableList>
      </Field>
      <Options defaultOpen>
        <Field label="레이아웃">
          <ChoiceCards
            label="레이아웃"
            value={layout}
            onChange={(value) => set({ layout: value })}
            choices={[
              {
                id: 'single',
                name: '한 장씩 보기',
                icon: <LayoutIcon kind="photo" />,
              },
              {
                id: 'carousel',
                name: '캐러셀',
                icon: <LayoutIcon kind="carousel1" />,
              },
              { id: 'list', name: '목록', icon: <LayoutIcon kind="list" /> },
              {
                id: 'thumb',
                name: '썸네일 보기',
                icon: <LayoutIcon kind="thumb" />,
              },
              { id: 'free', name: '자유', icon: <LayoutIcon kind="free" /> },
            ]}
          />
        </Field>
        <Field label="연결 URL">
          <UrlField
            label="연결 URL"
            value={url}
            onChange={(value) => set({ url: value })}
          />
        </Field>
        <SwitchRow
          label="이미지 슬라이드"
          checked={slide}
          onChange={(value) => set({ slide: value })}
        />
        <SwitchRow
          label="이미지 비율 유지"
          checked={keepRatio}
          onChange={(value) => set({ keepRatio: value })}
        />
      </Options>
    </>
  );
}

const LINES = [
  { id: 'none', name: '선 없음', path: 'M12 3l10 10M22 3L12 13' },
  { id: 'dashed', name: '점선', path: 'M1 8h32', dash: '4 3' },
  { id: 'solid', name: '실선', path: 'M1 8h32' },
  {
    id: 'wave',
    name: '물결',
    path: 'M1 8q4-6 8 0t8 0 8 0 8 0',
  },
  {
    id: 'zigzag',
    name: '지그재그',
    path: 'M1 10l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5',
  },
] as const;

export function SpacerForm({ block, set }: FormProps<Block<'spacer'>>) {
  const { line, height } = block.data;
  const id = useId();
  const change = (value: string) =>
    set({ height: Math.min(100, Math.max(0, Number(value) || 0)) });
  return (
    <>
      <Field label="구분선">
        <div
          role="radiogroup"
          aria-label="구분선"
          className="grid grid-cols-5 gap-[10px]"
        >
          {LINES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={line === item.id}
              onClick={() => set({ line: item.id })}
              className={`flex h-[72px] flex-col items-center justify-center gap-1 rounded-[5px] border text-sm font-semibold ${
                line === item.id
                  ? 'border-black bg-black text-white'
                  : 'border-line text-sub'
              }`}
            >
              <svg viewBox="0 0 34 16" width="54" height="24" aria-hidden>
                <path
                  d={item.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray={'dash' in item ? item.dash : undefined}
                />
              </svg>
              {item.name}
            </button>
          ))}
        </div>
      </Field>
      <Field label="여백 조절">
        <div className="flex gap-[6px]">
          <input
            type="range"
            aria-label="여백"
            min={0}
            max={100}
            value={height}
            onChange={(e) => change(e.target.value)}
            className="bar-range min-w-0 flex-1"
            style={{ '--fill': `${height}%` } as React.CSSProperties}
          />
          <label
            htmlFor={id}
            className="flex h-[30px] w-[90px] items-center justify-end gap-1 rounded-[5px] border border-line pr-3 font-semibold"
          >
            <input
              id={id}
              inputMode="numeric"
              aria-label="여백 숫자"
              value={height}
              onChange={(e) => change(e.target.value)}
              className="w-10 text-right outline-none"
            />
            <span className="text-xs">px</span>
          </label>
        </div>
      </Field>
    </>
  );
}

export function MusicForm({ block, set }: FormProps<Block<'music'>>) {
  const { url, title, links } = block.data;
  return (
    <>
      <Field label="음악 URL" required>
        <TextInput
          label="음악 URL"
          type="url"
          placeholder="유튜브 뮤직, 스포티파이, 사운드클라우드 주소"
          value={url}
          onChange={(value) => set({ url: value })}
        />
      </Field>
      <Field label="대표문구">
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="곡 이름을 적어 주세요"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <div>
        <UrlList
          items={links}
          placeholder="다른 음악 채널 주소"
          onChange={(next) => set({ links: next })}
        />
        <AddButton
          onClick={() =>
            set({ links: [...links, { id: newId(), url: '' }].slice(0, 10) })
          }
        >
          다른 음악 채널 추가
        </AddButton>
      </div>
    </>
  );
}

export function MapForm({ block, set }: FormProps<Block<'map'>>) {
  return (
    <Field label="주소 입력" required>
      <TextInput
        label="주소"
        maxLength={300}
        placeholder="도로명 주소나 장소 이름을 적어 주세요"
        value={block.data.address}
        onChange={(address) => set({ address })}
      />
    </Field>
  );
}

export function FileForm({ block, set }: FormProps<Block<'file'>>) {
  const { title, description, image, files, collect } = block.data;
  return (
    <>
      <Field label="대표문구" required>
        <div className="flex items-start gap-[5px]">
          <TextInput
            label="대표문구"
            maxLength={200}
            placeholder="자료 이름을 적어 주세요"
            value={title}
            onChange={(value) => set({ title: value })}
          />
          <ImageField
            value={image}
            onChange={(value) => set({ image: value })}
          />
        </div>
      </Field>
      <Field label="상세설명">
        <TextArea
          label="상세설명"
          maxLength={2000}
          placeholder="자료를 짧게 설명해 주세요"
          value={description}
          onChange={(value) => set({ description: value })}
        />
      </Field>
      <Field
        label="파일 업로드"
        required
        hint="파일 하나에 4MB, 10개까지 올릴 수 있습니다"
      >
        {files.length > 0 && (
          <ul className="mb-3 flex flex-col gap-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex h-[46px] items-center gap-2 rounded-[5px] border border-line px-3 text-sm"
              >
                <span className="min-w-0 flex-1 truncate font-semibold">
                  {file.name}
                </span>
                <span className="text-sub">
                  {Math.max(1, Math.round(file.size / 1024))}KB
                </span>
                <RemoveButton
                  label="파일 삭제"
                  onClick={() =>
                    set({ files: files.filter((f) => f.id !== file.id) })
                  }
                />
              </li>
            ))}
          </ul>
        )}
        <UploadButton
          label="파일 첨부"
          image={false}
          multiple
          className={addButtonClass}
          onUpload={(added) =>
            set({
              files: [
                ...files,
                ...added.map((file) => ({ id: newId(), ...file })),
              ].slice(0, 10),
            })
          }
        >
          + 파일 첨부
        </UploadButton>
      </Field>
      <CollectField
        value={collect}
        onChange={(value) => set({ collect: value })}
      />
    </>
  );
}
