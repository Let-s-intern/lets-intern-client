import type { CSSProperties } from 'react';
import type { Design } from '@/common/doc/schema';

export interface Background {
  id: string;
  name: string;
  css: string;
  /** 큰 화면에서 휴대폰 틀 바깥에 까는 색 */
  outer: string;
  dark?: boolean;
  /** 배경 위에서 반짝이는 별 */
  stars?: boolean;
  /** 배경 위를 천천히 떠다니는 빛의 색 */
  glow?: [string, string, string];
  /** 디자인 탭에 바로 보이는 배경과 그 견본의 버튼색 */
  sample?: string;
}

/** 렛츠커리어 심볼을 크게 깔기 위한 그림 */
const PETALS = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 37"><defs><linearGradient id="g" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#907CFF" stop-opacity=".16"/><stop offset="1" stop-color="#4D55F5" stop-opacity=".03"/></linearGradient></defs><path fill="url(#g)" d="M34.268 33.8254C31.7843 35.2186 27.2431 32.3698 22.8488 27.0983C24.2404 31.3523 24.191 34.7469 22.4204 35.7401C20.4246 36.8596 16.8029 34.6137 13.3225 30.4439C13.8662 33.0966 13.467 35.2434 12.049 36.0388C9.69598 37.3587 5.42849 34.4573 2.51734 29.5583C-0.393814 24.6593 -0.84624 19.6179 1.50682 18.2979C2.92475 17.5025 5.03784 18.24 7.13041 20.0237C5.15377 15.0103 4.96266 10.8397 6.95849 9.72017C8.72915 8.72693 11.7796 10.3827 14.8757 13.6807C12.3742 7.34765 12.1055 2.10233 14.5892 0.709125C17.9507 -1.1765 25.081 4.70822 30.5152 13.853C35.9493 22.9978 37.6295 31.9398 34.268 33.8254Z"/></svg>',
)}")`;

/** 인쇄물처럼 보이게 하는 고운 입자 */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .22 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>',
)}")`;

export const BACKGROUNDS: Background[] = [
  {
    id: 'lets',
    name: '렛츠',
    css: `${PETALS} 135% 104% / 88% auto no-repeat, ${PETALS} -70% -6% / 62% auto no-repeat, radial-gradient(circle at 88% 8%, #C9BFFF, transparent 48%), radial-gradient(circle at 5% 62%, #C4D4FF, transparent 50%), linear-gradient(165deg, #F4F1FF, #E4E3FF)`,
    outer: 'linear-gradient(150deg, #907CFF, #4D55F5)',
    glow: ['#907CFF', '#6FA8FF', '#D9B8FF'],
    sample: '#4D55F5',
  },
  {
    id: 'dawn',
    name: '새벽빛',
    css: `radial-gradient(ellipse 90% 34% at 50% 0%, #C9D2FF, transparent), radial-gradient(circle at 100% 46%, #E6E0FF, transparent 42%), radial-gradient(circle at 0% 88%, #DCEBFF, transparent 44%), linear-gradient(180deg, #F3F5FF, #F8F9FE)`,
    outer: 'linear-gradient(160deg, #DDE2FF, #EDEBFF 55%, #DCE9FF)',
    glow: ['#C3CBFF', '#E3DAFF', '#CFE4FF'],
    sample: '#4D55F5',
  },
  {
    id: 'mist',
    name: '크롬',
    css: `${GRAIN}, linear-gradient(158deg, #FBFCFD 0%, #C9CED8 17%, #F5F7FA 33%, #B4BBC8 52%, #ECEFF4 68%, #C2C8D4 84%, #F7F8FA 100%)`,
    outer: 'linear-gradient(150deg, #8D96A6, #5F6878)',
    sample: '#000000',
  },
  {
    id: 'bubble',
    name: '홀로그램',
    css: `${GRAIN}, radial-gradient(circle at 12% 12%, #FFC6EC, transparent 42%), radial-gradient(circle at 92% 26%, #B9E6FF, transparent 46%), radial-gradient(circle at 18% 68%, #C5FFE6, transparent 44%), radial-gradient(circle at 88% 90%, #FFE3A8, transparent 46%), #DCC9FF`,
    outer: 'linear-gradient(130deg, #F3B4E0, #A9C8FF 50%, #A8F0D6)',
    glow: ['#FF9FE0', '#8FD8FF', '#FFF0A8'],
    sample: '#8A3FFC',
  },
  {
    id: 'aurora',
    name: '오로라',
    css: 'radial-gradient(ellipse 90% 34% at 20% 20%, #19E3A6B8, transparent), radial-gradient(ellipse 100% 30% at 90% 38%, #3C7BFFB0, transparent), radial-gradient(ellipse 80% 30% at 20% 62%, #9A3DFF8C, transparent), linear-gradient(#050914, #0B1026)',
    outer: 'radial-gradient(circle at 25% 20%, #0D5B55, #050914 65%)',
    dark: true,
    glow: ['#14D9A0', '#3C7BFF', '#9A3DFF'],
    stars: true,
    sample: '#2FF0B5',
  },
  {
    id: 'night',
    name: '미드나잇',
    css: 'radial-gradient(circle at 50% -8%, #6A5BFF, transparent 46%), radial-gradient(circle at 100% 100%, #2B2F8F, transparent 50%), #080A1C',
    outer: '#05060F',
    dark: true,
    stars: true,
  },
  {
    id: 'sunset',
    name: '선셋',
    css: `${GRAIN}, radial-gradient(circle at 85% 6%, #FFD36E, transparent 42%), radial-gradient(circle at 6% 44%, #FF86A8, transparent 55%), linear-gradient(170deg, #FF9A62, #FF7FB0 52%, #C79BFF)`,
    outer: 'linear-gradient(150deg, #FF7A59, #8A3FFC)',
    glow: ['#FFC45E', '#FF7FB0', '#C79BFF'],
  },
  {
    id: 'sea',
    name: '딥 블루',
    css: `${GRAIN}, radial-gradient(circle at 78% 12%, #1E86E0, transparent 44%), radial-gradient(circle at 0% 70%, #2F4BFF, transparent 55%), linear-gradient(175deg, #1257E6, #071A5C)`,
    outer: '#06133F',
    dark: true,
    glow: ['#1E86E0', '#2F4BFF', '#1FE0D0'],
  },
  {
    id: 'leaf',
    name: '라임',
    css: `${GRAIN}, radial-gradient(circle at 88% 10%, #F6FF9E, transparent 46%), radial-gradient(circle at 8% 82%, #6FE8A2, transparent 52%), #D3F96B`,
    outer: '#B4DF45',
    glow: ['#F9FF8A', '#7DF0B0', '#C2FF4D'],
  },
  {
    id: 'grid',
    name: '네온 그리드',
    css: 'radial-gradient(circle at 50% 0%, #7A5CFF80, transparent 55%), radial-gradient(circle at 50% 110%, #FF3DA680, transparent 48%), linear-gradient(#FFFFFF14 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, #FFFFFF14 1px, transparent 1px) 0 0 / 32px 32px, #0B0A17',
    outer: '#07060F',
    dark: true,
  },
  {
    id: 'dots',
    name: '블랙 도트',
    css: 'radial-gradient(circle at 80% 0%, #FFFFFF26, transparent 45%), radial-gradient(#FFFFFF2E 1.2px, transparent 1.6px) 0 0 / 18px 18px, #101012',
    outer: '#08080A',
    dark: true,
  },
  {
    id: 'white',
    name: '페이퍼',
    css: `${GRAIN}, linear-gradient(170deg, #FFFFFF, #F4F2EC)`,
    outer: '#E6E2D8',
  },
  {
    id: 'sky',
    name: '맑은 하늘',
    css: `${GRAIN}, radial-gradient(circle at 80% 6%, #FFFFFF, transparent 40%), radial-gradient(circle at 10% 58%, #FFFFFFB0, transparent 38%), linear-gradient(180deg, #A9D4FF, #E9F5FF)`,
    outer: 'linear-gradient(180deg, #6FB2F2, #B9DDFB)',
    glow: ['#FFFFFF', '#C9E6FF', '#FFFFFF'],
    sample: '#1F6FEB',
  },
  {
    id: 'blossom',
    name: '벚꽃',
    css: `${GRAIN}, radial-gradient(circle at 85% 10%, #FFD1E3, transparent 48%), radial-gradient(circle at 8% 70%, #FFC2D9, transparent 50%), linear-gradient(170deg, #FFF3F8, #FFE3EE)`,
    outer: 'linear-gradient(150deg, #F9A8C9, #F6C6DA)',
    glow: ['#FFB3D1', '#FFD9E8', '#FFC7DD'],
    sample: '#E8437F',
  },
  {
    id: 'mint',
    name: '민트 소다',
    css: `${GRAIN}, radial-gradient(circle at 90% 12%, #B9FFF0, transparent 48%), radial-gradient(circle at 5% 78%, #C6F3FF, transparent 50%), linear-gradient(165deg, #EDFFFA, #CFF7EC)`,
    outer: 'linear-gradient(150deg, #5CD6B8, #7CCBEA)',
    glow: ['#8FF5DA', '#A6E8FF', '#D6FFF0'],
    sample: '#0B8F73',
  },
  {
    id: 'peach',
    name: '피치',
    css: `${GRAIN}, radial-gradient(circle at 12% 10%, #FFE9C7, transparent 46%), radial-gradient(circle at 92% 60%, #FFB9A3, transparent 52%), linear-gradient(170deg, #FFF1E4, #FFD5C2)`,
    outer: 'linear-gradient(150deg, #FFA685, #FFCF9E)',
    glow: ['#FFD29E', '#FFAE94', '#FFE8C9'],
    sample: '#F2573D',
  },
  {
    id: 'galaxy',
    name: '갤럭시',
    css: `radial-gradient(ellipse 80% 40% at 75% 22%, #B43CFF80, transparent), radial-gradient(ellipse 90% 38% at 15% 62%, #FF4F9E66, transparent), linear-gradient(#0A0618, #170A33)`,
    outer: '#080414',
    dark: true,
    glow: ['#7A2BFF', '#FF4F9E', '#2F6BFF'],
    stars: true,
    sample: '#FF5CB0',
  },
  {
    id: 'forest',
    name: '딥 그린',
    css: `${GRAIN}, radial-gradient(circle at 82% 8%, #2E8B63, transparent 46%), radial-gradient(circle at 4% 74%, #1B6B5A, transparent 52%), linear-gradient(175deg, #14513F, #082A22)`,
    outer: '#061F19',
    dark: true,
    glow: ['#2FA878', '#1B7F6A', '#7BD389'],
    sample: '#D9F27E',
  },
  {
    id: 'lavender',
    name: '라벤더',
    css: `${GRAIN}, radial-gradient(circle at 15% 8%, #EBDDFF, transparent 48%), radial-gradient(circle at 92% 72%, #D5C6FF, transparent 52%), linear-gradient(170deg, #F8F4FF, #E8DEFF)`,
    outer: 'linear-gradient(150deg, #A98BF0, #CDB8FA)',
    glow: ['#CDB5FF', '#E9D8FF', '#BFC4FF'],
  },
  {
    id: 'butter',
    name: '버터',
    css: `${GRAIN}, radial-gradient(circle at 88% 8%, #FFF6BF, transparent 48%), linear-gradient(170deg, #FFFBE8, #FFEFB0)`,
    outer: 'linear-gradient(150deg, #F5CF5B, #FBE59A)',
    glow: ['#FFE680', '#FFF4C2', '#FFD98A'],
  },
  {
    id: 'coral',
    name: '코랄',
    css: `${GRAIN}, radial-gradient(circle at 90% 10%, #FFB199, transparent 46%), radial-gradient(circle at 6% 80%, #FF5E7E, transparent 54%), linear-gradient(165deg, #FF8E7A, #FF6B81)`,
    outer: 'linear-gradient(150deg, #E8485F, #FF9A7A)',
    glow: ['#FFC2A8', '#FF5E7E', '#FF9F80'],
  },
  {
    id: 'wine',
    name: '와인',
    css: `${GRAIN}, radial-gradient(circle at 80% 6%, #A3264F, transparent 48%), radial-gradient(circle at 6% 78%, #6B1740, transparent 54%), linear-gradient(175deg, #5E1233, #26081A)`,
    outer: '#1C0512',
    dark: true,
    glow: ['#C93A67', '#7A1F55', '#FF8A7A'],
  },
  {
    id: 'cyber',
    name: '사이버',
    css: `radial-gradient(circle at 100% 0%, #00E5FF66, transparent 45%), radial-gradient(circle at 0% 100%, #FF2BD666, transparent 48%), repeating-linear-gradient(0deg, #FFFFFF08 0 1px, transparent 1px 4px), #0A0A14`,
    outer: 'linear-gradient(135deg, #14051C, #04161C)',
    dark: true,
  },
  {
    id: 'gingham',
    name: '체크',
    css: `linear-gradient(90deg, #8FB6FF40 50%, transparent 50%) 0 0 / 36px 36px, linear-gradient(#8FB6FF40 50%, transparent 50%) 0 0 / 36px 36px, #F7FAFF`,
    outer: '#A9C5F5',
  },
  {
    id: 'stripe',
    name: '스트라이프',
    css: `repeating-linear-gradient(90deg, #FFE1EA 0 22px, #FFF8FA 22px 44px)`,
    outer: '#F6B9CB',
  },
  {
    id: 'paper-grid',
    name: '모눈종이',
    css: `linear-gradient(#5B7FBF26 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(90deg, #5B7FBF26 1px, transparent 1px) 0 0 / 22px 22px, #FCFCF7`,
    outer: '#D5DCE6',
  },
];

const google = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${family}&display=swap`;

export const FONTS = [
  {
    id: 'suit',
    name: 'SUIT',
    group: '고딕',
    family: 'SUIT Variable',
    css: '',
  },
  {
    id: 'pretendard',
    name: '프리텐다드',
    group: '고딕',
    family: 'Pretendard Variable',
    css: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css',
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
export function readableOn(hex: string, limit = 0.179): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > limit ? '#111111' : '#FFFFFF';
}

export function backgroundOf(design: Design): CSSProperties {
  const { kind, color, image, preset } = design.background;
  if (kind === 'color') return { background: color };
  if (kind === 'image' && image) {
    return {
      background: `center / cover no-repeat url("${encodeURI(image)}")`,
    };
  }
  return { background: presetOf(preset).css };
}

export function presetOf(id: string): Background {
  return BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
}

/** 큰 화면에서 휴대폰 틀 바깥에 까는 배경. */
export function outerOf(design: Design, cover = ''): CSSProperties {
  const { kind, color, preset } = design.background;
  if (kind === 'preset') return { background: presetOf(preset).outer };
  if (kind === 'color') {
    // 단색을 그대로 깔면 페이지와 바깥이 붙어 보인다. 표지가 있으면 표지 왼쪽 위 색을 번지게 한다
    if (cover) {
      return {
        background: `0 0 / 300% 600% no-repeat url("${encodeURI(cover)}")`,
        filter: 'blur(80px)',
        transform: 'scale(1.4)',
      };
    }
    const base = `color-mix(in srgb, ${color} 80%, #4A5676)`;
    const tint = `color-mix(in srgb, ${design.buttonColor} 16%, ${base})`;
    return { background: `linear-gradient(160deg, ${base}, ${tint})` };
  }
  return {
    ...backgroundOf(design),
    filter: 'blur(40px)',
    transform: 'scale(1.2)',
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
  // 굵은 글자라 빨강, 주황 같은 중간 밝기에서는 흰 글자가 더 잘 보인다
  const onButton = readableOn(buttonColor, 0.3);
  const full = buttonScope === 'full';
  return {
    '--btn': buttonColor,
    '--on-btn': onButton,
    '--card': full ? buttonColor : '#FFFFFF',
    '--on-card': full ? onButton : '#111111',
    // 마우스를 올렸을 때 카드를 채우는 색. 이미 버튼색인 카드는 반대로 뒤집는다
    '--fill': full ? onButton : buttonColor,
    '--on-fill': full ? buttonColor : onButton,
    '--text': textColorOf(design),
    '--radius': `${design.radius}px`,
    '--shadow': `${shadow.x}px ${shadow.y}px ${shadow.blur}px rgb(0 0 0 / ${shadow.opacity}%)`,
    color: 'var(--text)',
    fontFamily: `'${fontOf(design.font).family}', 'SUIT Variable', sans-serif`,
  } as CSSProperties;
}
