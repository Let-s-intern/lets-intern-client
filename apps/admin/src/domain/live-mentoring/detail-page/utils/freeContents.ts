import {
  type DetailPageFreeContent,
  type FreeContentPosition,
  freeContentPositionSchema,
} from '@/api/live-mentoring/liveMentoringDetailPageSchema';

/** 편집 폼의 자유 입력란 한 건. `uid` 는 화면에서 항목을 구분하는 값이고 서버에 보내지 않는다 */
export type FreeContentItem = DetailPageFreeContent & { uid: string };

export const DEFAULT_FREE_CONTENT_POSITION: FreeContentPosition =
  'AFTER_MENTORING_TYPES';

/** 화면에 나오는 위치 순서 */
const POSITIONS = freeContentPositionSchema.options;

/** 목록 순서를 공개 페이지에 보이는 순서와 맞춘다. 같은 위치 안의 순서는 그대로다 */
export const sortFreeContents = (items: FreeContentItem[]): FreeContentItem[] =>
  [...items].sort(
    (a, b) => POSITIONS.indexOf(a.position) - POSITIONS.indexOf(b.position),
  );

/**
 * 보이는 순서로 한 칸 옮긴다. 같은 위치에 이웃이 있으면 둘을 바꾸고, 없으면 이웃 위치로 넘어간다.
 * `items` 는 `sortFreeContents` 를 거친 목록이다. 더 갈 곳이 없으면 null.
 */
export const moveFreeContent = (
  items: FreeContentItem[],
  index: number,
  step: -1 | 1,
): { items: FreeContentItem[]; index: number } | null => {
  const item = items[index];
  const neighbor = items[index + step];

  if (neighbor?.position === item.position) {
    const next = [...items];
    next[index] = neighbor;
    next[index + step] = item;
    return { items: next, index: index + step };
  }

  const position = POSITIONS[POSITIONS.indexOf(item.position) + step];
  if (!position) return null;
  return {
    items: items.map((each, i) => (i === index ? { ...item, position } : each)),
    index,
  };
};

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] };

/** 목록에서 항목을 알아볼 이름. 본문 앞부분, 글이 없으면 이미지 수를 쓴다 */
export const freeContentLabel = (content: string | null): string => {
  let imageCount = 0;
  const collect = (node: LexicalNode): string => {
    if (node.type === 'image' || node.type === 'inline-image') imageCount += 1;
    return node.text ?? (node.children ?? []).map(collect).join(' ');
  };
  try {
    const text = collect(JSON.parse(content ?? '').root)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 30);
    return text || (imageCount > 0 ? `이미지 ${imageCount}장` : '글 없음');
  } catch {
    return '글 없음';
  }
};
