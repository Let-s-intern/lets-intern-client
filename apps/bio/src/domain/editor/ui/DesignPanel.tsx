'use client';

import clsx from 'clsx';
import { ImagePlus, Search, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { type Design, newId } from '@/common/doc/schema';
import {
  ColorField,
  Field,
  ImageField,
  Range,
  Segmented,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import { STICKER_SHAPES, StickerShape } from '@/common/viewer/Sticker';
import { BACKGROUNDS, FONTS } from '@/common/viewer/theme';
import { useEditor } from '../hooks/useEditor';

const BUTTON_COLORS = [
  '#000000',
  '#7546FF',
  '#4438FF',
  '#FAD2D2',
  '#C1F6F1',
  '#B6D5B0',
  '#FCEFC9',
];

const ACTIONS = [
  { id: 'ripple', name: '퍼짐' },
  { id: 'wave', name: '물결' },
  { id: 'fill', name: '채움' },
  { id: 'none', name: '없음' },
  { id: 'lift', name: '떠오름' },
  { id: 'shake', name: '흔들림' },
  { id: 'glow', name: '빛남' },
] as const;

const SHADOWS = [
  { name: '은은하게', value: { x: 0, y: 2, blur: 8, opacity: 12 } },
  { name: '겹친 판', value: { x: 4, y: 4, blur: 0, opacity: 100 } },
  { name: '두꺼운 판', value: { x: 6, y: 6, blur: 0, opacity: 100 } },
];

const RECOMMENDED: Partial<Design>[] = [
  {
    background: {
      kind: 'preset',
      preset: 'sunset',
      color: '#FFFFFF',
      image: '',
    },
    buttonColor: '#7546FF',
    buttonScope: 'partial',
    radius: 24,
    font: 'jua',
  },
  {
    background: {
      kind: 'preset',
      preset: 'night',
      color: '#FFFFFF',
      image: '',
    },
    buttonColor: '#4438FF',
    buttonScope: 'full',
    radius: 12,
    font: 'pretendard',
  },
  {
    background: { kind: 'preset', preset: 'leaf', color: '#FFFFFF', image: '' },
    buttonColor: '#2F6B3C',
    buttonScope: 'partial',
    radius: 16,
    font: 'gowun-dodum',
  },
  {
    background: { kind: 'preset', preset: 'grid', color: '#FFFFFF', image: '' },
    buttonColor: '#000000',
    buttonScope: 'partial',
    radius: 0,
    font: 'plex',
  },
  {
    background: { kind: 'preset', preset: 'sea', color: '#FFFFFF', image: '' },
    buttonColor: '#1F5FD6',
    buttonScope: 'full',
    radius: 30,
    font: 'noto-sans',
  },
  {
    background: { kind: 'preset', preset: 'dots', color: '#FFFFFF', image: '' },
    buttonColor: '#FAD2D2',
    buttonScope: 'full',
    radius: 20,
    font: 'gaegu',
  },
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[10px] bg-white">
      <h2 className="border-b border-[#ECECF0] px-4 py-4 text-base font-bold">
        {title}
      </h2>
      <div className="flex flex-col gap-6 px-[22px] py-5">{children}</div>
    </section>
  );
}

function Tile({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={clsx(
        'flex h-[66px] flex-1 items-center justify-center rounded-[5px] border text-sm font-semibold',
        active ? 'border-black text-black' : 'border-line text-sub',
      )}
    >
      {children}
    </button>
  );
}

function FontSection({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('전체');
  const fonts = FONTS.filter(
    (f) =>
      (group === '전체' || f.group === group) && f.name.includes(query.trim()),
  );
  return (
    <Section title="폰트">
      <div className="relative">
        <TextInput
          label="폰트 검색"
          placeholder="폰트 이름 검색"
          value={query}
          onChange={setQuery}
        />
        <Search size={18} className="absolute right-3 top-3.5 text-sub" />
      </div>
      <Chips
        value={group}
        options={['전체', '고딕', '명조·바탕', '손글씨', '개성']}
        onChange={setGroup}
      />
      <div className="grid grid-cols-3 gap-2">
        {fonts.map((font) => (
          <button
            key={font.id}
            type="button"
            aria-pressed={value === font.id}
            onClick={() => onChange(font.id)}
            className={clsx(
              'h-[60px] rounded-[5px] border text-base',
              value === font.id
                ? 'border-black bg-black text-white'
                : 'border-line',
            )}
            style={{ fontFamily: `'${font.family}'` }}
          >
            {font.css && (
              <link rel="stylesheet" href={font.css} precedence="default" />
            )}
            {font.name}
          </button>
        ))}
      </div>
    </Section>
  );
}

function Chips({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={clsx(
            'rounded-[5px] border px-3 py-2 text-sm font-semibold',
            value === name ? 'border-black bg-black text-white' : 'border-line',
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function StickerSection({
  stickers,
  onChange,
}: {
  stickers: Design['stickers'];
  onChange: (stickers: Design['stickers']) => void;
}) {
  const [group, setGroup] = useState('전체');
  const add = (kind: 'shape' | 'image', value: string) =>
    onChange(
      [
        ...stickers,
        { id: newId(), kind, value, x: 50, y: 120, size: 60, rotate: 0 },
      ].slice(0, 20),
    );
  const patch = (id: string, value: Partial<Design['stickers'][number]>) =>
    onChange(stickers.map((s) => (s.id === id ? { ...s, ...value } : s)));
  return (
    <Section title="스티커">
      <Chips
        value={group}
        options={['전체', '도형', '자연', '표시']}
        onChange={setGroup}
      />
      <div className="grid grid-cols-6 gap-2">
        {Object.entries(STICKER_SHAPES)
          .filter(([, shape]) => group === '전체' || shape.group === group)
          .map(([id, shape]) => (
            <button
              key={id}
              type="button"
              aria-label={`${shape.name} 스티커 추가`}
              onClick={() => add('shape', id)}
              className="flex aspect-square items-center justify-center rounded-[6px] bg-[#F3F4F7]"
            >
              <StickerShape shape={id} size="60%" />
            </button>
          ))}
        <UploadButton
          label="내 스티커 올리기"
          className="flex aspect-square flex-col items-center justify-center rounded-[6px] border border-dashed border-sub text-[11px] text-sub"
          onUpload={([file]) => add('image', file.src)}
        >
          <ImagePlus size={20} /> 올리기
        </UploadButton>
      </div>
      {stickers.length > 0 && (
        <Field label="붙인 스티커" hint="미리보기에서 끌어서 옮길 수 있습니다">
          <ul className="flex flex-col gap-2">
            {stickers.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 rounded-[6px] border border-line p-3"
              >
                {s.kind === 'shape' ? (
                  <StickerShape shape={s.value} size={32} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.value} alt="" className="size-8 object-contain" />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Range
                    label="크기"
                    min={20}
                    max={200}
                    value={s.size}
                    onChange={(size) => patch(s.id, { size })}
                  />
                  <Range
                    label="회전"
                    min={-180}
                    max={180}
                    value={s.rotate}
                    onChange={(rotate) => patch(s.id, { rotate })}
                  />
                </div>
                <button
                  type="button"
                  aria-label="스티커 삭제"
                  onClick={() =>
                    onChange(stickers.filter((x) => x.id !== s.id))
                  }
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        </Field>
      )}
    </Section>
  );
}

export function DesignPanel() {
  const { doc, update } = useEditor();
  const { design } = doc;
  const [before, setBefore] = useState<Design | null>(null);
  const [step, setStep] = useState(0);
  const [adjust, setAdjust] = useState<'radius' | 'shadow' | null>(null);
  const [more, setMore] = useState(false);
  const set = (patch: Partial<Design>) =>
    update((draft) => {
      Object.assign(draft.design, patch);
    });
  const { background, shadow } = design;
  const swatch =
    'size-[49px] rounded-[6px] ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-accent border border-black/5';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 rounded-[10px] bg-gradient-to-r from-[#4438FF] to-[#8A5BFF] p-4 text-white">
        <Sparkles size={22} />
        <p className="flex-1 font-bold">어울리는 디자인을 골라 드립니다</p>
        {before && (
          <button
            type="button"
            className="flex items-center gap-1 text-sm font-semibold"
            onClick={() => {
              set(before);
              setBefore(null);
            }}
          >
            <Undo2 size={16} /> 되돌리기
          </button>
        )}
        <button
          type="button"
          className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#4438FF]"
          onClick={() => {
            if (!before) setBefore(design);
            set(RECOMMENDED[step % RECOMMENDED.length]);
            setStep(step + 1);
          }}
        >
          추천 디자인
        </button>
      </div>

      <Section title="배경">
        <div className="flex flex-wrap gap-2">
          {BACKGROUNDS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-label={`${b.name} 배경`}
              aria-pressed={
                background.kind === 'preset' && background.preset === b.id
              }
              onClick={() =>
                set({
                  background: { ...background, kind: 'preset', preset: b.id },
                })
              }
              className={swatch}
              style={{ background: b.css }}
            />
          ))}
          <ColorField
            label="색상 선택"
            value={background.color}
            onChange={(color) =>
              set({ background: { ...background, kind: 'color', color } })
            }
          />
          <UploadButton
            label="배경 사진 올리기"
            className="flex size-[49px] flex-col items-center justify-center rounded-[6px] bg-sub text-[9px] font-bold text-white"
            onUpload={([file]) =>
              set({
                background: { ...background, kind: 'image', image: file.src },
              })
            }
          >
            <ImagePlus size={18} /> 사진
          </UploadButton>
        </div>
      </Section>

      <Section title="버튼">
        <Field label="버튼색">
          <div className="mb-4 flex flex-wrap gap-2">
            {BUTTON_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`버튼색 ${color}`}
                aria-pressed={design.buttonColor === color}
                onClick={() => set({ buttonColor: color })}
                className={swatch}
                style={{ background: color }}
              />
            ))}
            <ColorField
              label="색상 선택"
              value={design.buttonColor}
              onChange={(buttonColor) => set({ buttonColor })}
            />
          </div>
          <div className="flex gap-5 text-sm font-semibold">
            {(['partial', 'full'] as const).map((scope) => (
              <label key={scope} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="scope"
                  className="size-[18px] accent-black"
                  checked={design.buttonScope === scope}
                  onChange={() => set({ buttonScope: scope })}
                />
                {scope === 'partial' ? '부분 적용' : '전체 적용'}
              </label>
            ))}
          </div>
        </Field>
        <Field label="버튼 모양">
          <div className="flex gap-2">
            {[
              { name: '둥근 사각', value: 12 },
              { name: '알약', value: 40 },
              { name: '사각', value: 0 },
            ].map(({ name, value }) => (
              <Tile
                key={name}
                label={name}
                active={design.radius === value}
                onClick={() => set({ radius: value })}
              >
                <span
                  className="h-7 w-[60%]"
                  style={{
                    borderRadius: value / 2,
                    background: design.radius === value ? '#000' : '#CDCED9',
                  }}
                />
              </Tile>
            ))}
            <Tile
              label="모양 조절"
              active={adjust === 'radius'}
              onClick={() => setAdjust(adjust === 'radius' ? null : 'radius')}
            >
              조절
            </Tile>
          </div>
          {adjust === 'radius' && (
            <div className="mt-3">
              <Range
                label="둥글기"
                unit="px"
                min={0}
                max={40}
                value={design.radius}
                onChange={(radius) => set({ radius })}
              />
            </div>
          )}
        </Field>
        <Field
          label="버튼 액션"
          hint="버튼에 마우스를 올렸을 때의 움직임입니다"
        >
          <div className="grid grid-cols-5 gap-2">
            {(more ? ACTIONS : ACTIONS.slice(0, 4)).map(({ id, name }) => (
              <Tile
                key={id}
                label={name}
                active={design.action === id}
                onClick={() => set({ action: id })}
              >
                {name}
              </Tile>
            ))}
            <Tile
              label="액션 더보기"
              active={more}
              onClick={() => setMore(!more)}
            >
              {more ? '접기' : '더보기'}
            </Tile>
          </div>
        </Field>
        <Field label="버튼 그림자">
          <div className="flex gap-2">
            {SHADOWS.map(({ name, value }) => {
              const active = (['x', 'y', 'blur', 'opacity'] as const).every(
                (k) => shadow[k] === value[k],
              );
              return (
                <Tile
                  key={name}
                  label={name}
                  active={active}
                  onClick={() => set({ shadow: value })}
                >
                  <span
                    className="h-7 w-[60%] rounded-[4px]"
                    style={{
                      background: active ? '#000' : '#CDCED9',
                      boxShadow: `${value.x}px ${value.y}px ${value.blur}px rgb(0 0 0 / ${Math.max(35, value.opacity)}%)`,
                    }}
                  />
                </Tile>
              );
            })}
            <Tile
              label="그림자 조절"
              active={adjust === 'shadow'}
              onClick={() => setAdjust(adjust === 'shadow' ? null : 'shadow')}
            >
              조절
            </Tile>
          </div>
          {adjust === 'shadow' && (
            <div className="mt-3 flex flex-col gap-2">
              <Range
                label="가로"
                unit="px"
                min={-20}
                max={20}
                value={shadow.x}
                onChange={(x) => set({ shadow: { ...shadow, x } })}
              />
              <Range
                label="세로"
                unit="px"
                min={-20}
                max={20}
                value={shadow.y}
                onChange={(y) => set({ shadow: { ...shadow, y } })}
              />
              <Range
                label="흐림"
                unit="px"
                min={0}
                max={40}
                value={shadow.blur}
                onChange={(blur) => set({ shadow: { ...shadow, blur } })}
              />
              <Range
                label="진하기"
                unit="%"
                min={0}
                max={100}
                value={shadow.opacity}
                onChange={(opacity) => set({ shadow: { ...shadow, opacity } })}
              />
            </div>
          )}
        </Field>
        <Field label="텍스트 색상">
          <div className="flex items-center gap-2">
            <Tile
              label="텍스트 색 자동 선택"
              active={design.textColor === 'auto'}
              onClick={() => set({ textColor: 'auto' })}
            >
              자동 선택
            </Tile>
            <Tile
              label="텍스트 색 직접 선택"
              active={design.textColor === 'custom'}
              onClick={() => set({ textColor: 'custom' })}
            >
              직접 선택
            </Tile>
            {design.textColor === 'custom' && (
              <ColorField
                label="색상"
                value={design.customTextColor}
                onChange={(customTextColor) => set({ customTextColor })}
              />
            )}
          </div>
        </Field>
      </Section>

      <StickerSection
        stickers={design.stickers}
        onChange={(stickers) => set({ stickers })}
      />
      <FontSection value={design.font} onChange={(font) => set({ font })} />

      <Section title="상단 메뉴">
        <Segmented
          label="상단 메뉴"
          value={design.topMenu}
          onChange={(topMenu) => set({ topMenu })}
          choices={[
            { id: 'profile', name: '사진과 이름' },
            { id: 'name', name: '이름만' },
            { id: 'none', name: '비공개' },
          ]}
        />
      </Section>
      <Section title="공유 / 구독 버튼">
        <Segmented
          label="공유 구독 버튼"
          value={design.share}
          onChange={(share) => set({ share })}
          choices={[
            { id: 'both', name: '모두 노출' },
            { id: 'none', name: '비공개' },
            { id: 'share', name: '공유' },
            { id: 'subscribe', name: '구독' },
          ]}
        />
      </Section>
      <Section title="로고">
        <Segmented
          label="로고"
          value={design.logo}
          onChange={(logo) => set({ logo })}
          choices={[
            { id: 'none', name: '없음' },
            { id: 'image', name: '내 로고' },
          ]}
        />
        {design.logo === 'image' && (
          <ImageField
            label="로고"
            value={design.logoImage}
            onChange={(logoImage) => set({ logoImage })}
          />
        )}
      </Section>
    </div>
  );
}
