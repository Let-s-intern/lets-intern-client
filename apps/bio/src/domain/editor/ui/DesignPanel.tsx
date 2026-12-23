'use client';

import clsx from 'clsx';
import {
  ArrowUpNarrowWide,
  Ban,
  Bell,
  Blend,
  Circle,
  CircleDot,
  Disc,
  Droplet,
  Ellipsis,
  HeartPulse,
  ImageOff,
  MoveUp,
  PanelBottom,
  PanelLeft,
  PanelLeftClose,
  Rainbow,
  RectangleHorizontal,
  RotateCcw,
  Search,
  Share,
  Shrink,
  Slash,
  SlidersHorizontal,
  Sparkles,
  Triangle,
  Undo2,
  UnfoldHorizontal,
  Vibrate,
  Waves,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { FaImage, FaPalette } from 'react-icons/fa6';
import { LogoMark } from '@/common/brand/Logo';
import { PersonShape } from '@/common/doc/icons';
import type { Design } from '@/common/doc/schema';
import {
  ColorPicker,
  ImageField,
  Range,
  SwitchRow,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import {
  BACKGROUNDS,
  FONTS,
  backgroundOf,
  fontOf,
  readableOn,
} from '@/common/viewer/theme';
import { actionClass } from '@/common/viewer/parts';
import { useEditor } from '../hooks/useEditor';
import { Card, Chips, Group, Tile } from './designParts';
import { StickerSection } from './StickerSection';

const BUTTON_COLORS = [
  '#000000',
  '#7546FF',
  '#4438FF',
  '#4D55F5',
  '#FAD2D2',
  '#C1F6F1',
  '#B6D5B0',
  '#FCEFC9',
  '#FFFFFF',
  '#6B7280',
  '#1F6FEB',
  '#38BDF8',
  '#0EA5A4',
  '#16A34A',
  '#A3E635',
  '#FACC15',
  '#FB923C',
  '#EF4444',
  '#E11D48',
  '#EC4899',
  '#F9A8D4',
  '#C4B5FD',
  '#7C2D12',
  '#14213D',
];

/** 바로 고를 수 있는 단색 배경 */
const PLAIN_COLORS = [
  '#FFFFFF',
  '#F5F5F7',
  '#E6EDFF',
  '#DCEBFF',
  '#E3F8F4',
  '#E6F6E2',
  '#FFF8DC',
  '#FFE9DB',
  '#FFE4EC',
  '#F0E6FF',
  '#D9CBB8',
  '#4D55F5',
  '#1B4D3E',
  '#7A1F3D',
  '#14213D',
  '#111111',
];

const ACTIONS = [
  { id: 'ripple', name: '퍼짐', icon: CircleDot },
  { id: 'splash', name: '물결 채움', icon: Waves },
  { id: 'swipe', name: '밀어 채움', icon: PanelLeftClose },
  { id: 'none', name: '없음', icon: X },
  { id: 'lift', name: '떠오름', icon: MoveUp },
  { id: 'shake', name: '흔들림', icon: Vibrate },
  { id: 'glow', name: '빛남', icon: Sparkles },
  { id: 'circle', name: '원형 채움', icon: Disc },
  { id: 'heartbeat', name: '두근거림', icon: HeartPulse },
  { id: 'rainbow', name: '무지개 테두리', icon: Rainbow },
  { id: 'rise', name: '차오름', icon: PanelBottom },
  { id: 'curtain', name: '커튼', icon: UnfoldHorizontal },
  { id: 'diagonal', name: '대각선', icon: Triangle },
  { id: 'gradient', name: '그라데이션', icon: Blend },
  { id: 'outline', name: '테두리', icon: RectangleHorizontal },
  { id: 'press', name: '눌림', icon: Shrink },
  { id: 'jelly', name: '젤리', icon: Droplet },
  { id: 'tilt', name: '기울임', icon: RotateCcw },
  { id: 'wave', name: '빛줄기', icon: Slash },
  { id: 'fill', name: '연한 채움', icon: PanelLeft },
] as const;

const SHADOWS = [
  { name: '은은하게', value: { x: 0, y: 2, blur: 6, opacity: 12 } },
  { name: '겹친 판', value: { x: 4, y: 4, blur: 0, opacity: 100 } },
  { name: '두꺼운 판', value: { x: 6, y: 6, blur: 0, opacity: 100 } },
];

/** 폰트 탭을 열었을 때 먼저 보여주는 묶음 */
const PICKED_FONTS = [
  'suit',
  'pretendard',
  'plex',
  'gowun-dodum',
  'gowun-batang',
  'gaegu',
  'jua',
  'do-hyeon',
  'noto-serif',
];

const RECOMMENDED: Partial<Design>[] = [
  {
    background: { kind: 'preset', preset: 'lets', color: '#FFFFFF', image: '' },
    buttonColor: '#4D55F5',
    buttonScope: 'partial',
    radius: 16,
    font: 'suit',
  },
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
    font: 'suit',
  },
  {
    background: { kind: 'preset', preset: 'leaf', color: '#FFFFFF', image: '' },
    buttonColor: '#111111',
    buttonScope: 'partial',
    radius: 16,
    font: 'gowun-dodum',
  },
  {
    background: { kind: 'preset', preset: 'grid', color: '#FFFFFF', image: '' },
    buttonColor: '#7A5CFF',
    buttonScope: 'full',
    radius: 6,
    font: 'plex',
  },
  {
    background: { kind: 'preset', preset: 'sea', color: '#FFFFFF', image: '' },
    buttonColor: '#BFEFFF',
    buttonScope: 'full',
    radius: 30,
    font: 'noto-sans',
  },
  {
    background: { kind: 'preset', preset: 'dots', color: '#FFFFFF', image: '' },
    buttonColor: '#D3F96B',
    buttonScope: 'full',
    radius: 20,
    font: 'pretendard',
  },
];

function FontSection({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('추천');
  const word = query.trim();
  // 검색할 때는 묶음과 상관없이 모두 찾는다
  const fonts = FONTS.filter((f) =>
    word
      ? f.name.toLowerCase().includes(word.toLowerCase())
      : group === '추천'
        ? PICKED_FONTS.includes(f.id)
        : f.group === group,
  );
  return (
    <Card title="폰트">
      <div className="flex flex-col gap-4">
        <div className="relative">
          <TextInput
            label="폰트 검색"
            placeholder="폰트 이름으로 찾기"
            value={query}
            onChange={setQuery}
          />
          <Search size={18} className="absolute right-3 top-3.5 text-sub" />
        </div>
        <Chips
          value={word ? '' : group}
          options={['추천', '고딕', '명조·바탕', '손글씨', '개성']}
          onChange={(next) => {
            setGroup(next);
            setQuery('');
          }}
        />
        <div className="grid grid-cols-3 gap-2">
          {fonts.map((font) => (
            <button
              key={font.id}
              type="button"
              aria-pressed={value === font.id}
              onClick={() => onChange(font.id)}
              className={clsx(
                'h-[76px] min-w-0 rounded-[8px] border px-1',
                value === font.id
                  ? 'border-[#171C2E] bg-[#171C2E] text-white'
                  : 'border-line',
              )}
            >
              {font.css && (
                <link rel="stylesheet" href={font.css} precedence="default" />
              )}
              <span
                className="block truncate text-lg"
                style={{ fontFamily: `'${font.family}'` }}
              >
                안녕하세요!
              </span>
              <span
                className={clsx(
                  'block truncate text-xs',
                  value === font.id ? 'text-white/70' : 'text-sub',
                )}
              >
                {font.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

/** 배경과 버튼색을 함께 보여주는 세로 견본. */
function BackgroundCard({
  name,
  css,
  button,
  active,
  onClick,
}: {
  name: string;
  css: string;
  button: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${name} 배경`}
      aria-pressed={active}
      onClick={onClick}
      className={clsx(
        'flex h-[99px] flex-col items-center justify-center gap-[7px] rounded-[5px] border border-black/5 px-1.5',
        active && 'ring-2 ring-black ring-offset-2',
      )}
      style={{ background: css }}
    >
      <span className="h-2 w-full rounded-full bg-white shadow-sm" />
      <span className="h-2 w-full rounded-full bg-white shadow-sm" />
      <span
        className="h-2 w-full rounded-full"
        style={{ background: button }}
      />
    </button>
  );
}

export function DesignPanel() {
  const { doc, update } = useEditor();
  const { design } = doc;
  const [before, setBefore] = useState<Design | null>(null);
  const [step, setStep] = useState(0);
  const [adjust, setAdjust] = useState<'radius' | 'shadow' | null>(null);
  const [more, setMore] = useState(false);
  const [allBackgrounds, setAllBackgrounds] = useState(false);
  const set = (patch: Partial<Design>) =>
    update((draft) => {
      Object.assign(draft.design, patch);
    });
  const { background, shadow } = design;
  const custom = !BUTTON_COLORS.includes(design.buttonColor);
  const shapes = [
    { name: '둥근 사각', value: 12 },
    { name: '알약', value: 40 },
    { name: '사각', value: 0 },
  ];
  const ring = 'ring-2 ring-accent ring-offset-2';
  const backdrops = BACKGROUNDS.filter(
    (b) =>
      allBackgrounds ||
      b.sample ||
      (background.kind === 'preset' && background.preset === b.id),
  );

  return (
    <div className="flex flex-col gap-2">
      <Card title="페이지 디자인">
        <div className="relative flex h-[179px] items-center justify-between overflow-hidden rounded-[20px] bg-[radial-gradient(circle_at_80%_20%,#3A3F86,#14183A_70%)] pl-[88px] pr-[70px] text-white max-sm:px-6">
          <div>
            <p className="text-sm text-white/80">배경, 버튼, 글꼴을 한 번에</p>
            <p className="mt-1 text-lg font-semibold leading-snug">
              어울리는 조합으로
              <br />
              바꿔 보세요
            </p>
            <button
              type="button"
              className="mt-3.5 flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-black px-6 text-sm font-semibold shadow-[0_0_0_4px_rgb(255_255_255/8%)] max-sm:px-4"
              onClick={() => {
                if (!before) setBefore(design);
                set(RECOMMENDED[step % RECOMMENDED.length]);
                setStep(step + 1);
              }}
            >
              <FaPalette size={15} />
              {before ? '다른 디자인 보기' : '추천 디자인 보기'}
            </button>
          </div>
          <div className="text-center">
            <p
              className="whitespace-nowrap text-[40px] leading-tight max-sm:text-[30px]"
              style={{ fontFamily: `'${fontOf(design.font).family}'` }}
            >
              가나다
            </p>
            <div className="mt-2 flex justify-center gap-3 text-[11px]">
              <span>
                <span
                  className="mx-auto mb-1 block size-7 rounded-full border border-white/50"
                  style={backgroundOf(design)}
                />
                배경
              </span>
              <span>
                <span
                  className="mx-auto mb-1 block size-7 rounded-full border border-white/50"
                  style={{ background: design.buttonColor }}
                />
                버튼
              </span>
            </div>
          </div>
          {before && (
            <button
              type="button"
              className="absolute right-4 top-4 flex items-center gap-1 text-xs font-semibold underline"
              onClick={() => {
                set(before);
                setBefore(null);
              }}
            >
              <Undo2 size={13} /> 되돌리기
            </button>
          )}
        </div>

        <Group title="배경색">
          <div className="grid grid-cols-6 gap-[13px] max-sm:grid-cols-4">
            {backdrops.map((b) => (
              <BackgroundCard
                key={b.id}
                name={b.name}
                css={b.css}
                button={b.sample ?? design.buttonColor}
                active={
                  background.kind === 'preset' && background.preset === b.id
                }
                onClick={() =>
                  set({
                    background: { ...background, kind: 'preset', preset: b.id },
                  })
                }
              />
            ))}
            <ColorPicker
              label="배경 색상 선택"
              value={background.color}
              className={clsx(
                'flex h-[99px] flex-col items-center justify-center gap-2 rounded-[5px] text-xs font-semibold text-white',
                background.kind === 'color' &&
                  'ring-2 ring-black ring-offset-2',
              )}
              onChange={(color) =>
                set({ background: { ...background, kind: 'color', color } })
              }
            >
              <FaPalette size={26} /> 색상 선택
            </ColorPicker>
            <UploadButton
              label="배경 사진 올리기"
              className={clsx(
                'flex h-[99px] flex-col items-center justify-center gap-2 rounded-[5px] bg-[linear-gradient(160deg,#5E8FA3,#1D3F55)] text-xs font-semibold text-white',
                background.kind === 'image' &&
                  'ring-2 ring-black ring-offset-2',
              )}
              onUpload={([file]) =>
                set({
                  background: { ...background, kind: 'image', image: file.src },
                })
              }
            >
              <FaImage size={26} /> 사진 올리기
            </UploadButton>
          </div>
          <button
            type="button"
            className="mt-3 text-xs font-semibold text-sub underline"
            onClick={() => setAllBackgrounds(!allBackgrounds)}
          >
            {allBackgrounds ? '배경 접기' : '배경 더 보기'}
          </button>
          <div className="mt-4 flex flex-wrap gap-2">
            {PLAIN_COLORS.map((color) => {
              const active =
                background.kind === 'color' &&
                background.color.toUpperCase() === color;
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={`단색 배경 ${color}`}
                  aria-pressed={active}
                  onClick={() =>
                    set({ background: { ...background, kind: 'color', color } })
                  }
                  className={clsx(
                    'size-[34px] rounded-full border border-black/10',
                    active && 'ring-2 ring-black ring-offset-2',
                  )}
                  style={{ background: color }}
                />
              );
            })}
          </div>
        </Group>

        <Group title="버튼색" line>
          <div className="flex flex-wrap gap-2">
            {BUTTON_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`버튼색 ${color}`}
                aria-pressed={design.buttonColor === color}
                onClick={() => set({ buttonColor: color })}
                className={clsx(
                  'size-[49px] rounded-[6px] border border-black/10',
                  design.buttonColor === color && ring,
                )}
                style={{ background: color }}
              />
            ))}
            <ColorPicker
              label="버튼 색상 선택"
              value={design.buttonColor}
              className={clsx(
                'flex size-[49px] flex-col items-center justify-center gap-0.5 rounded-[6px] text-[9px] font-semibold text-white',
                custom && ring,
              )}
              onChange={(buttonColor) => set({ buttonColor })}
            >
              <FaPalette size={20} /> 색상 선택
            </ColorPicker>
          </div>
          <div className="mt-4 flex gap-5 text-sm font-semibold">
            {(['partial', 'full'] as const).map((scope) => (
              <label
                key={scope}
                className={clsx(
                  'flex items-center gap-2',
                  design.buttonScope !== scope && 'text-sub',
                )}
              >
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
        </Group>

        <Group title="버튼 모양" line>
          <div className="flex gap-2">
            {shapes.map(({ name, value }) => (
              <Tile
                key={name}
                label={name}
                active={design.radius === value}
                onClick={() => set({ radius: value })}
              >
                <span
                  className="h-7 w-[62%] bg-current"
                  style={{ borderRadius: value / 2 }}
                />
              </Tile>
            ))}
            <Tile
              label="모양 조절"
              active={
                adjust === 'radius' ||
                !shapes.some((shape) => shape.value === design.radius)
              }
              onClick={() => setAdjust(adjust === 'radius' ? null : 'radius')}
            >
              <SlidersHorizontal size={18} /> 조절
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
          <div className="mt-4">
            <SwitchRow
              label="입체감"
              hint="프로필, 이미지, 링크 카드에 그림자와 움직임을 더합니다"
              checked={design.depth}
              onChange={(depth) => set({ depth })}
            />
          </div>
        </Group>

        <Group title="버튼 액션">
          <div className="grid grid-cols-5 gap-2">
            {ACTIONS.filter(
              ({ id }, i) => more || i < 4 || design.action === id,
            ).map(({ id, name, icon: Icon }) => (
              <Tile
                key={id}
                label={name}
                active={design.action === id}
                onClick={() => set({ action: id })}
                // 고르기 전에 마우스를 올려 효과를 볼 수 있다
                className={clsx(
                  'bio-card flex-col !gap-1.5 bg-white',
                  actionClass(id),
                )}
                style={
                  {
                    '--btn': design.buttonColor,
                    '--fill': design.buttonColor,
                    '--on-fill': readableOn(design.buttonColor, 0.3),
                  } as React.CSSProperties
                }
              >
                <Icon size={20} />
                <span className="text-[11px] leading-none">{name}</span>
              </Tile>
            ))}
            <Tile
              label={more ? '액션 접기' : '액션 더보기'}
              active={false}
              onClick={() => setMore(!more)}
            >
              <span className="flex flex-col items-center text-xs text-sub">
                {more ? (
                  <ArrowUpNarrowWide size={20} />
                ) : (
                  <Ellipsis size={20} />
                )}
                {more ? '접기' : '더보기'}
              </span>
            </Tile>
          </div>
        </Group>

        <Group title="버튼 그림자">
          <div className="flex gap-2">
            {SHADOWS.map(({ name, value }) => (
              <Tile
                key={name}
                label={name}
                active={(['x', 'y', 'blur', 'opacity'] as const).every(
                  (k) => shadow[k] === value[k],
                )}
                onClick={() => set({ shadow: value })}
              >
                <span
                  className="h-7 w-[60%] rounded-[5px] border border-current bg-white"
                  style={{
                    boxShadow: `${value.x / 1.5}px ${value.y / 1.5}px ${value.blur}px ${value.blur ? 'rgb(0 0 0 / 40%)' : 'currentColor'}`,
                  }}
                />
              </Tile>
            ))}
            <Tile
              label="그림자 조절"
              active={adjust === 'shadow'}
              onClick={() => setAdjust(adjust === 'shadow' ? null : 'shadow')}
            >
              <SlidersHorizontal size={18} /> 조절
            </Tile>
          </div>
          {adjust === 'shadow' && (
            <div className="mt-3 flex flex-col gap-2">
              {(
                [
                  ['x', '가로', 'px', -20, 20],
                  ['y', '세로', 'px', -20, 20],
                  ['blur', '흐림', 'px', 0, 40],
                  ['opacity', '진하기', '%', 0, 100],
                ] as const
              ).map(([key, label, unit, min, max]) => (
                <Range
                  key={key}
                  label={label}
                  unit={unit}
                  min={min}
                  max={max}
                  value={shadow[key]}
                  onChange={(value) =>
                    set({ shadow: { ...shadow, [key]: value } })
                  }
                />
              ))}
            </div>
          )}
        </Group>

        <Group title="텍스트 색상">
          <div className="grid grid-cols-2 gap-2">
            <Tile
              label="텍스트 색 자동 선택"
              active={design.textColor === 'auto'}
              onClick={() => set({ textColor: 'auto' })}
            >
              <span className="size-6 rounded-[5px] bg-black" /> 자동 선택
            </Tile>
            <ColorPicker
              label="텍스트 색 직접 선택"
              value={design.customTextColor}
              className={clsx(
                'flex h-[66px] items-center justify-center gap-2 rounded-[5px] border !bg-none text-sm font-semibold',
                design.textColor === 'custom'
                  ? 'border-black text-black'
                  : 'border-line text-[#B9BAC6]',
              )}
              onChange={(customTextColor) =>
                set({ textColor: 'custom', customTextColor })
              }
            >
              <span
                className="size-6 rounded-full"
                style={{
                  background:
                    design.textColor === 'custom'
                      ? design.customTextColor
                      : 'conic-gradient(#F55, #FC3, #5C6, #39F, #A5F, #F55)',
                  outline:
                    design.textColor === 'custom' &&
                    readableOn(design.customTextColor) === '#111111'
                      ? '1px solid #D0D0DA'
                      : undefined,
                }}
              />
              직접 선택
            </ColorPicker>
          </div>
        </Group>
      </Card>

      <StickerSection
        stickers={design.stickers}
        onChange={(stickers) => set({ stickers })}
      />
      <FontSection value={design.font} onChange={(font) => set({ font })} />

      <Card title="상단 메뉴">
        <div className="flex gap-2">
          {(
            [
              ['profile', '사진과 이름'],
              ['name', '이름만'],
            ] as const
          ).map(([id, name]) => (
            <Tile
              key={id}
              label={name}
              active={design.scrollMenu === id}
              onClick={() => set({ scrollMenu: id })}
            >
              <span className="flex w-[84%] items-center justify-between rounded-full border border-current px-2 py-1.5">
                <Share size={11} />
                <span className="flex items-center gap-1">
                  {id === 'profile' && (
                    <PersonShape className="size-4 rounded-full bg-[#E3E4EA]" />
                  )}
                  <span className="h-1.5 w-7 rounded-full bg-current" />
                </span>
                <Bell size={11} />
              </span>
            </Tile>
          ))}
          <Tile
            label="상단 메뉴 비공개"
            active={design.scrollMenu === 'none'}
            onClick={() => set({ scrollMenu: 'none' })}
          >
            <Ban size={18} /> 비공개
          </Tile>
        </div>
      </Card>
      <Card title="공유 / 구독 버튼">
        <div className="flex gap-2">
          {(
            [
              ['both', '노출', Circle],
              ['none', '비공개', Ban],
              ['share', '공유', Share],
              ['subscribe', '구독', Bell],
            ] as const
          ).map(([id, name, Icon]) => (
            <Tile
              key={id}
              label={name}
              active={design.share === id}
              onClick={() => set({ share: id })}
            >
              {id === 'both' ? (
                <span className="flex gap-1">
                  <Share size={17} />
                  <Bell size={17} />
                </span>
              ) : (
                <Icon size={18} />
              )}
              {name}
            </Tile>
          ))}
        </div>
      </Card>
      <Card title="로고">
        <div className="flex gap-2">
          <Tile
            label="렛츠 로고"
            active={design.logo === 'brand'}
            onClick={() => set({ logo: 'brand' })}
          >
            <LogoMark size={20} /> 렛츠 로고
          </Tile>
          <Tile
            label="내 로고"
            active={design.logo === 'image'}
            onClick={() => set({ logo: 'image' })}
          >
            <FaImage size={18} /> 내 로고
          </Tile>
          <Tile
            label="로고 없음"
            active={design.logo === 'none'}
            onClick={() => set({ logo: 'none' })}
          >
            <ImageOff size={18} /> 로고 없음
          </Tile>
        </div>
        {design.logo === 'image' && (
          <div className="mt-3">
            <ImageField
              label="로고"
              value={design.logoImage}
              onChange={(logoImage) => set({ logoImage })}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
