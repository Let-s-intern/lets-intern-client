import { uploadFile } from '@/api/file';
import { AutoThumbnailSettings } from '@/api/blog/blogSchema';

/**
 * 블로그 자동 썸네일. 운영 블로그 썸네일과 같은 형식으로 그린다:
 * 4:3 단색 배경, 오른쪽 위 흰 로고, `[ 라벨 ]` 상자, 왼쪽 아래 검정·흰 자막 상자 두 줄
 */

/** 운영 블로그 썸네일에 쓰인 배경색 */
export const AUTO_THUMBNAIL_PALETTE = [
  '#A3A3A3',
  '#FF6B6B',
  '#FF8C42',
  '#8EA5F7',
  '#FFCD5E',
  '#FFC4C4',
  '#CBC8F8',
  '#B5E2FA',
  '#BFA190',
  '#FFD2A6',
  '#C4F08B',
] as const;

/** 올리는 파일 이름. S3 주소에 그대로 남아 자동 썸네일인지 알아보는 표시가 된다 */
export const AUTO_THUMBNAIL_FILE_NAME = 'auto-thumbnail.png';
const AUTO_THUMBNAIL_MARK = 'auto-thumbnail';

/** 썸네일이 비어 있거나 자동으로 만든 것이면 자동 썸네일로 다룬다 */
export const isAutoThumbnail = (url: string) =>
  url === '' || url.includes(AUTO_THUMBNAIL_MARK);

export const pickAutoThumbnailColor = (seed: number) =>
  AUTO_THUMBNAIL_PALETTE[
    Math.abs(Math.trunc(seed)) % AUTO_THUMBNAIL_PALETTE.length
  ];

/** 팔레트에서 무작위로 고른다. except 를 주면 그 색은 빼고 고른다 */
export const randomAutoThumbnailColor = (except?: string) => {
  const candidates = AUTO_THUMBNAIL_PALETTE.filter((color) => color !== except);
  return candidates[Math.floor(Math.random() * candidates.length)];
};

export const createAutoThumbnailSettings = (
  seed: number,
): AutoThumbnailSettings => ({
  color: pickAutoThumbnailColor(seed),
  lines: null,
  label: null,
});

/** 제목 끝의 (…)·[…] 문구는 라벨로 뗀다. 운영 썸네일의 `[ 부제 ]` 자리다 */
export const splitTitleSuffix = (
  title: string,
): { main: string; suffix: string | null } => {
  const trimmed = title.trim();
  const match = trimmed.match(/^(.*?)\s*[([]([^()[\]]+)[)\]]$/);
  if (!match || !match[1].trim()) return { main: trimmed, suffix: null };
  return { main: match[1].trim(), suffix: match[2].trim() };
};

const SINGLE_LINE_MAX_LENGTH = 14;

/**
 * 자막 두 줄로 나눈다. 쉼표·물음표·느낌표·쌍점 뒤를 먼저 자르고,
 * 없으면 가운데에 가까운 띄어쓰기에서 자른다
 */
export const splitCaption = (text: string): string[] => {
  const s = text.trim();
  if (!s) return [];
  if (s.length <= SINGLE_LINE_MAX_LENGTH) return [s];

  const middle = s.length / 2;
  let best = -1;
  let bestScore = Infinity;
  for (let i = 1; i < s.length - 1; i++) {
    let cut = -1;
    let bonus = 0;
    if (/[,?!:]/.test(s[i]) && s[i + 1] === ' ') {
      cut = i + 1;
      bonus = -6;
    } else if (s[i] === ' ') {
      cut = i;
    }
    if (cut < 0) continue;
    const score = Math.abs(cut - middle) + bonus;
    if (score < bestScore) {
      bestScore = score;
      best = cut;
    }
  }
  if (best < 0) return [s];
  return [s.slice(0, best).trim(), s.slice(best).trim()];
};

/** 실제로 그릴 내용 */
export interface AutoThumbnailSpec {
  color: string;
  lines: string[];
  label: string;
}

/** 사람이 고치지 않은 칸은 제목·카테고리에서 채운다 */
export const resolveAutoThumbnail = (
  settings: AutoThumbnailSettings,
  title: string,
  categoryLabel: string,
): AutoThumbnailSpec => {
  const { main, suffix } = splitTitleSuffix(title);
  return {
    color: settings.color,
    lines: (settings.lines ?? splitCaption(main)).filter(
      (line) => line.trim() !== '',
    ),
    label: settings.label ?? suffix ?? categoryLabel,
  };
};

/**
 * 수정 창에서 고친 값을 설정으로 바꾼다.
 * 제목에서 만든 값과 같으면 null 로 두어 제목을 바꿀 때 따라 바뀌게 한다
 */
export const toAutoThumbnailSettings = (
  edited: AutoThumbnailSpec,
  fromTitle: AutoThumbnailSpec,
): AutoThumbnailSettings => {
  const lines = edited.lines.map((line) => line.trim()).filter(Boolean);
  const sameLines =
    lines.length === fromTitle.lines.length &&
    lines.every((line, i) => line === fromTitle.lines[i]);
  const label = edited.label.trim();
  return {
    color: edited.color,
    lines: sameLines ? null : lines,
    label: label === fromTitle.label ? null : label,
  };
};

// 운영 썸네일(4096×3072)을 1200×900 으로 줄여 잰 값
const WIDTH = 1200;
const HEIGHT = 900;
const FONT_FAMILY = '"Pretendard Variable", Pretendard, sans-serif';
const INK = '#111111';

const LOGO = { width: 200, height: 58, right: 56, top: 70 };
const LABEL = {
  top: 182,
  height: 108,
  paddingX: 48,
  fontSize: 46,
  maxWidth: 760,
};
const CAPTION = {
  left: 100,
  right: 56,
  bottom: 820,
  height: 106,
  gap: 20,
  paddingX: 52,
  fontSize: 72,
  minFontSize: 48,
};
const CAPTION_MAX_WIDTH = WIDTH - CAPTION.left - CAPTION.right;

let whiteLogo: Promise<HTMLImageElement> | null = null;

/** 렛츠커리어 로고를 흰색으로 바꿔 불러온다 */
const loadWhiteLogo = () => {
  whiteLogo ??= fetch('/logo/logo-gradient-text.svg')
    .then((res) => res.text())
    .then(
      (svg) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const white = svg
            .replace(/fill="(?!none)[^"]*"/g, 'fill="#FFFFFF"')
            .replace(/stop-color="[^"]*"/g, 'stop-color="#FFFFFF"');
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(white)}`;
        }),
    )
    .catch((error) => {
      whiteLogo = null;
      throw error;
    });
  return whiteLogo;
};

const fitText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) => {
  let fitted = text;
  while (fitted.length > 1 && ctx.measureText(fitted).width > maxWidth) {
    fitted = `${fitted.slice(0, -2)}…`;
  }
  return fitted;
};

/** 자동 썸네일을 PNG 로 그린다 */
export const drawAutoThumbnail = async (
  spec: AutoThumbnailSpec,
): Promise<Blob> => {
  await Promise.all([
    document.fonts.load(`700 ${CAPTION.fontSize}px ${FONT_FAMILY}`),
    document.fonts.load(`700 ${LABEL.fontSize}px ${FONT_FAMILY}`),
  ]);
  const logo = await loadWhiteLogo();

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('썸네일을 그릴 수 없는 브라우저입니다.');

  ctx.fillStyle = spec.color;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.drawImage(
    logo,
    WIDTH - LOGO.right - LOGO.width,
    LOGO.top,
    LOGO.width,
    LOGO.height,
  );
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '-1.5px';

  // 오른쪽 끝에 붙는 [ 라벨 ] 상자
  if (spec.label) {
    ctx.font = `700 ${LABEL.fontSize}px ${FONT_FAMILY}`;
    const label = `[ ${fitText(ctx, spec.label, LABEL.maxWidth)} ]`;
    const boxLeft = WIDTH - ctx.measureText(label).width - LABEL.paddingX * 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(boxLeft, LABEL.top, WIDTH - boxLeft, LABEL.height);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxLeft, LABEL.top, WIDTH - boxLeft + 4, LABEL.height);
    ctx.fillStyle = INK;
    ctx.fillText(
      label,
      boxLeft + LABEL.paddingX,
      LABEL.top + LABEL.height / 2 + 2,
    );
  }

  // 왼쪽 아래 자막: 첫 줄 검정 상자, 둘째 줄 흰 상자. 아래를 맞춘다
  const lines = spec.lines.slice(0, 2);
  const textMaxWidth = CAPTION_MAX_WIDTH - CAPTION.paddingX * 2;
  let fontSize = CAPTION.fontSize;
  const fits = () => {
    ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
    return lines.every((line) => ctx.measureText(line).width <= textMaxWidth);
  };
  while (fontSize > CAPTION.minFontSize && !fits()) fontSize -= 2;

  const top =
    CAPTION.bottom -
    lines.length * CAPTION.height -
    (lines.length - 1) * CAPTION.gap;
  ctx.letterSpacing = '-2px';
  lines.forEach((line, i) => {
    const text = fitText(ctx, line, textMaxWidth);
    const boxWidth = ctx.measureText(text).width + CAPTION.paddingX * 2;
    const y = top + i * (CAPTION.height + CAPTION.gap);
    const dark = i === 0;
    ctx.fillStyle = dark ? '#000000' : '#FFFFFF';
    ctx.fillRect(CAPTION.left, y, boxWidth, CAPTION.height);
    ctx.fillStyle = dark ? '#FFFFFF' : INK;
    ctx.fillText(
      text,
      CAPTION.left + CAPTION.paddingX,
      y + CAPTION.height / 2 + 3,
    );
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('썸네일 이미지를 만들지 못했습니다.')),
      'image/png',
    );
  });
};

/** 자동 썸네일을 그려 올리고 주소를 돌려준다 */
export const uploadAutoThumbnail = async (spec: AutoThumbnailSpec) => {
  const blob = await drawAutoThumbnail(spec);
  return uploadFile({
    file: new File([blob], AUTO_THUMBNAIL_FILE_NAME, { type: 'image/png' }),
    type: 'BLOG',
  });
};
