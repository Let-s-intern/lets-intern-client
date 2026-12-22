import type { CSSProperties } from 'react';
import type { Design } from '@/common/doc/schema';

export const BACKGROUNDS = [
  {
    id: 'mist',
    name: '안개',
    css: 'radial-gradient(circle at 60% 30%, #F0F1F3, #D9DAE0 75%)',
  },
  { id: 'white', name: '흰색', css: '#FFFFFF' },
  {
    id: 'dots',
    name: '물방울',
    css: 'radial-gradient(#E4E6EC 14%, transparent 15%) 0 0 / 24px 24px, #FFFFFF',
  },
  {
    id: 'grid',
    name: '모눈',
    css: 'linear-gradient(#E3E7F0 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, #E3E7F0 1px, #FAFBFE 1px) 0 0 / 24px 24px',
  },
  {
    id: 'sunset',
    name: '노을',
    css: 'linear-gradient(170deg, #FFE3C7, #FFB5C5 55%, #C9A7F5)',
  },
  {
    id: 'sea',
    name: '바다',
    css: 'linear-gradient(170deg, #D8F3FF, #9FD0FF 60%, #7FA8F5)',
  },
  {
    id: 'leaf',
    name: '새싹',
    css: 'linear-gradient(170deg, #F1FAE4, #C4E6BD)',
  },
  {
    id: 'night',
    name: '밤',
    css: 'radial-gradient(circle at 70% 20%, #35406E, #11152B 70%)',
    dark: true,
  },
] as { id: string; name: string; css: string; dark?: boolean }[];

const google = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${family}&display=swap`;

export const FONTS = [
  {
    id: 'pretendard',
    name: '프리텐다드',
    group: '고딕',
    family: 'Pretendard Variable',
    css: '',
  },
  {
    id: 'noto-sans',
    name: '노토 산스',
    group: '고딕',
    family: 'Noto Sans KR',
    css: google('Noto+Sans+KR:wght@400;700'),
  },
  {
    id: 'nanum-gothic',
    name: '나눔고딕',
    group: '고딕',
    family: 'Nanum Gothic',
    css: google('Nanum+Gothic:wght@400;700'),
  },
  {
    id: 'plex',
    name: 'IBM 플렉스',
    group: '고딕',
    family: 'IBM Plex Sans KR',
    css: google('IBM+Plex+Sans+KR:wght@400;700'),
  },
  {
    id: 'gowun-dodum',
    name: '고운돋움',
    group: '고딕',
    family: 'Gowun Dodum',
    css: google('Gowun+Dodum'),
  },
  {
    id: 'noto-serif',
    name: '노토 세리프',
    group: '명조·바탕',
    family: 'Noto Serif KR',
    css: google('Noto+Serif+KR:wght@400;700'),
  },
  {
    id: 'nanum-myeongjo',
    name: '나눔명조',
    group: '명조·바탕',
    family: 'Nanum Myeongjo',
    css: google('Nanum+Myeongjo:wght@400;700'),
  },
  {
    id: 'gowun-batang',
    name: '고운바탕',
    group: '명조·바탕',
    family: 'Gowun Batang',
    css: google('Gowun+Batang:wght@400;700'),
  },
  {
    id: 'nanum-pen',
    name: '나눔손글씨 펜',
    group: '손글씨',
    family: 'Nanum Pen Script',
    css: google('Nanum+Pen+Script'),
  },
  {
    id: 'gaegu',
    name: '개구',
    group: '손글씨',
    family: 'Gaegu',
    css: google('Gaegu:wght@400;700'),
  },
  {
    id: 'hi-melody',
    name: '하이멜로디',
    group: '손글씨',
    family: 'Hi Melody',
    css: google('Hi+Melody'),
  },
  { id: 'jua', name: '주아', group: '개성', family: 'Jua', css: google('Jua') },
  {
    id: 'do-hyeon',
    name: '도현',
    group: '개성',
    family: 'Do Hyeon',
    css: google('Do+Hyeon'),
  },
  {
    id: 'black-han',
    name: '검은고딕',
    group: '개성',
    family: 'Black Han Sans',
    css: google('Black+Han+Sans'),
  },
  {
    id: 'dongle',
    name: '동글',
    group: '개성',
    family: 'Dongle',
    css: google('Dongle:wght@400;700'),
  },
];

export function fontOf(id: string) {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

/** 배경색 위에서 더 잘 읽히는 글자색. */
export function readableOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.179 ? '#111111' : '#FFFFFF';
}

export function backgroundOf(design: Design): CSSProperties {
  const { kind, color, image, preset } = design.background;
  if (kind === 'color') return { background: color };
  if (kind === 'image' && image) {
    return {
      background: `center / cover no-repeat url("${encodeURI(image)}")`,
    };
  }
  return {
    background: (BACKGROUNDS.find((b) => b.id === preset) ?? BACKGROUNDS[0])
      .css,
  };
}

function textColorOf(design: Design): string {
  if (design.textColor === 'custom') return design.customTextColor;
  const { kind, color, preset } = design.background;
  if (kind === 'color') return readableOn(color);
  const dark = BACKGROUNDS.find((b) => b.id === preset)?.dark;
  return kind === 'preset' && dark ? '#FFFFFF' : '#111111';
}

export function themeVars(design: Design): CSSProperties {
  const { shadow, buttonColor, buttonScope } = design;
  const onButton = readableOn(buttonColor);
  const full = buttonScope === 'full';
  return {
    '--btn': buttonColor,
    '--on-btn': onButton,
    '--card': full ? buttonColor : '#FFFFFF',
    '--on-card': full ? onButton : '#111111',
    '--text': textColorOf(design),
    '--radius': `${design.radius}px`,
    '--shadow': `${shadow.x}px ${shadow.y}px ${shadow.blur}px rgb(0 0 0 / ${shadow.opacity}%)`,
    color: 'var(--text)',
    fontFamily: `'${fontOf(design.font).family}', 'Pretendard Variable', sans-serif`,
  } as CSSProperties;
}
