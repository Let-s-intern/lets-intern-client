'use client';

import { ImagePlus, X } from 'lucide-react';
import { type Block, type Collect, newId } from '@/common/doc/schema';
import {
  CheckBox,
  ChoiceCards,
  Field,
  ImageField,
  Options,
  Range,
  Segmented,
  TextArea,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import { SortableList } from '@/common/ui/SortableList';
import { LayoutIcon } from '../LayoutIcon';
import { AddButton, type FormProps, patchItem, RemoveButton } from './links';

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
    <Field label="수집할 고객정보">
      <div className="flex gap-5">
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
  return (
    <SortableList
      items={items}
      onChange={onChange}
      className="mb-3 flex flex-col gap-2"
    >
      {(item, handle) => (
        <div className="flex items-center gap-2">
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
      <Field
        label="동영상 URL"
        required
        hint="유튜브, 비메오, 틱톡 영상 주소를 넣을 수 있습니다"
      >
        <UrlList
          items={items}
          placeholder="https://www.youtube.com/watch?v="
          onChange={(next) => set({ items: next })}
        />
        <AddButton
          onClick={() => set({ items: [...items, { id: newId(), url: '' }] })}
        >
          동영상 추가
        </AddButton>
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'basic', name: '기본', icon: <LayoutIcon kind="list" /> },
            {
              id: 'carousel',
              name: '캐러셀',
              icon: <LayoutIcon kind="carousel1" />,
            },
            { id: 'grid2', name: '2열', icon: <LayoutIcon kind="grid2" /> },
          ]}
        />
      </Field>
      <Options>
        <CheckBox
          checked={autoplay}
          onChange={(value) => set({ autoplay: value })}
        >
          자동 재생 (소리 없음)
        </CheckBox>
      </Options>
    </>
  );
}

export function TextForm({ block, set }: FormProps<Block<'text'>>) {
  const { title, body, layout, align, size } = block.data;
  return (
    <>
      <Field label="대표문구">
        <TextArea
          label="대표문구"
          rows={1}
          maxLength={500}
          placeholder="제목"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="상세문구">
        <TextArea
          label="상세문구"
          rows={5}
          maxLength={5000}
          placeholder="내용"
          value={body}
          onChange={(value) => set({ body: value })}
        />
      </Field>
      <Field label="레이아웃">
        <Segmented
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'basic', name: '기본 나열형' },
            { id: 'toggle', name: '토글 접기형' },
          ]}
        />
      </Field>
      <Field label="정렬">
        <Segmented
          label="정렬"
          value={align}
          onChange={(value) => set({ align: value })}
          choices={[
            { id: 'left', name: '왼쪽' },
            { id: 'center', name: '가운데' },
            { id: 'right', name: '오른쪽' },
          ]}
        />
      </Field>
      <SizeField value={size} onChange={(value) => set({ size: value })} />
    </>
  );
}

export function GalleryForm({ block, set }: FormProps<Block<'gallery'>>) {
  const { images, layout, url, slide, keepRatio } = block.data;
  return (
    <>
      <Field label="이미지" required hint="30장까지 넣을 수 있습니다">
        <SortableList
          items={images}
          onChange={(next) => set({ images: next })}
          className="mb-2 flex flex-col gap-2"
        >
          {(item, handle, index) => (
            <div className="flex items-center gap-3 rounded-[6px] border border-line p-2">
              {handle}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt=""
                className="size-12 rounded-[4px] object-cover"
              />
              <span className="flex-1 text-sm font-semibold">
                {index + 1}번 이미지
              </span>
              <button
                type="button"
                aria-label="이미지 삭제"
                onClick={() =>
                  set({ images: images.filter((i) => i.id !== item.id) })
                }
              >
                <X size={18} />
              </button>
            </div>
          )}
        </SortableList>
        <UploadButton
          label="이미지 추가"
          multiple
          className="flex h-[84px] w-full flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed border-sub text-sm font-semibold text-sub"
          onUpload={(files) =>
            set({
              images: [
                ...images,
                ...files.map(({ src }) => ({ id: newId(), src })),
              ].slice(0, 30),
            })
          }
        >
          <ImagePlus size={22} /> 이미지 추가
        </UploadButton>
      </Field>
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={layout}
          onChange={(value) => set({ layout: value })}
          choices={[
            { id: 'single', name: '한 장씩', icon: <LayoutIcon kind="card" /> },
            {
              id: 'carousel',
              name: '캐러셀',
              icon: <LayoutIcon kind="carousel1" />,
            },
            { id: 'list', name: '목록', icon: <LayoutIcon kind="list" /> },
            { id: 'thumb', name: '썸네일', icon: <LayoutIcon kind="thumb" /> },
            { id: 'free', name: '자유', icon: <LayoutIcon kind="free" /> },
          ]}
        />
      </Field>
      <Options>
        <Field label="연결 URL">
          <TextInput
            label="연결 URL"
            type="url"
            placeholder="https://"
            value={url}
            onChange={(value) => set({ url: value })}
          />
        </Field>
        <CheckBox checked={slide} onChange={(value) => set({ slide: value })}>
          이미지 자동으로 넘기기
        </CheckBox>
        <CheckBox
          checked={keepRatio}
          onChange={(value) => set({ keepRatio: value })}
        >
          원본 비율 유지
        </CheckBox>
      </Options>
    </>
  );
}

export function SpacerForm({ block, set }: FormProps<Block<'spacer'>>) {
  return (
    <>
      <Field label="구분선">
        <Segmented
          label="구분선"
          value={block.data.line}
          onChange={(line) => set({ line })}
          choices={[
            { id: 'none', name: '없음' },
            { id: 'dashed', name: '점선' },
            { id: 'solid', name: '실선' },
            { id: 'wave', name: '물결' },
            { id: 'zigzag', name: '지그재그' },
          ]}
        />
      </Field>
      <Range
        label="간격"
        unit="px"
        min={0}
        max={100}
        value={block.data.height}
        onChange={(height) => set({ height })}
      />
    </>
  );
}

export function MusicForm({ block, set }: FormProps<Block<'music'>>) {
  const { url, title, links } = block.data;
  return (
    <>
      <Field
        label="음악 URL"
        required
        hint="유튜브, 유튜브 뮤직, 스포티파이, 사운드클라우드를 지원합니다"
      >
        <TextInput
          label="음악 URL"
          type="url"
          placeholder="https://open.spotify.com/track/"
          value={url}
          onChange={(value) => set({ url: value })}
        />
      </Field>
      <Field label="대표문구">
        <TextInput
          label="대표문구"
          maxLength={200}
          placeholder="곡 이름"
          value={title}
          onChange={(value) => set({ title: value })}
        />
      </Field>
      <Field label="다른 음악 채널 연결">
        <UrlList
          items={links}
          placeholder="https://"
          onChange={(next) => set({ links: next })}
        />
        <AddButton
          onClick={() =>
            set({ links: [...links, { id: newId(), url: '' }].slice(0, 10) })
          }
        >
          채널 추가
        </AddButton>
      </Field>
    </>
  );
}

export function MapForm({ block, set }: FormProps<Block<'map'>>) {
  return (
    <Field
      label="주소"
      required
      hint="도로명 주소나 장소 이름을 적으면 지도에 표시됩니다"
    >
      <TextInput
        label="주소"
        maxLength={300}
        placeholder="서울특별시 마포구"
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
        <div className="flex items-start gap-1.5">
          <TextInput
            label="대표문구"
            maxLength={200}
            placeholder="자료 이름"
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
          placeholder="자료 설명"
          value={description}
          onChange={(value) => set({ description: value })}
        />
      </Field>
      <Field
        label="파일"
        required
        hint="파일 하나에 4MB, 10개까지 올릴 수 있습니다"
      >
        <ul className="mb-2 flex flex-col gap-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-2 rounded-[6px] border border-line p-3 text-sm"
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
        <UploadButton
          label="파일 올리기"
          image={false}
          multiple
          className="mx-auto flex h-11 min-w-[200px] items-center justify-center rounded-[4px] bg-[#2F3035] font-semibold text-white"
          onUpload={(added) =>
            set({
              files: [
                ...files,
                ...added.map((file) => ({ id: newId(), ...file })),
              ].slice(0, 10),
            })
          }
        >
          + 파일 올리기
        </UploadButton>
      </Field>
      <CollectField
        value={collect}
        onChange={(value) => set({ collect: value })}
      />
    </>
  );
}
