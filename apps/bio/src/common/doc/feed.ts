import type { Block, FeedType, LinkItem } from './schema';

const SITE = 'https://www.letscareer.co.kr';

/** 블럭을 처음 넣을 때의 제목과 "전체 보기" 가 여는 목록 주소. */
export const FEED_INFO: Record<FeedType, { title: string; more: string }> = {
  challenge: {
    title: '모집 중인 챌린지',
    more: `${SITE}/program?type=CHALLENGE`,
  },
  live: { title: 'LIVE 클래스', more: `${SITE}/program?type=LIVE` },
  mentoring: {
    title: '1:1 LIVE 멘토링',
    more: `${SITE}/program?catalog=mentoring`,
  },
  vod: { title: 'VOD 클래스', more: `${SITE}/program?type=VOD` },
  guidebook: { title: '가이드북', more: `${SITE}/program?type=GUIDEBOOK` },
  blog: { title: '블로그', more: `${SITE}/blog/list` },
  library: { title: '무료 자료집', more: `${SITE}/library/list` },
};

export interface FeedItem extends LinkItem {
  /** 신청기간. 한국 시간이며 정해지지 않은 쪽은 빈 문자열이다 */
  start: string;
  end: string;
  /** 아직 신청을 받지 않는다. 자동 목록에는 나오지 않고 불러오기에서만 고를 수 있다 */
  upcoming: boolean;
}

export type Feeds = Partial<Record<FeedType, FeedItem[]>>;

/** 신청기간에만 보이게 하는 예약 설정. 기간이 없으면 예약을 끈다. */
export function scheduleOf({
  start,
  end,
}: Pick<FeedItem, 'start' | 'end'>): Block['schedule'] {
  return {
    enabled: Boolean(start || end),
    mode: start && end ? 'range' : end ? 'hide' : 'show',
    start: start.slice(0, 16),
    end: end.slice(0, 16),
  };
}

export function isFeedBlock(block: Block): block is Block<FeedType> {
  return block.type in FEED_INFO;
}

/** 블럭에 실제로 보일 항목. 직접 고른 것을 고른 순서대로, 또는 앞에서부터 정한 개수만큼. */
export function feedItems(block: Block<FeedType>, feeds: Feeds): FeedItem[] {
  const { pick, picked, hidden, count, info } = block.data;
  const open = (feeds[block.type] ?? []).filter((item) => !item.upcoming);
  const shown = pick
    ? picked.flatMap((id) => open.find((item) => item.id === id) ?? [])
    : open.filter((item) => !hidden.includes(item.id)).slice(0, count);
  return shown.map((item) => (info ? item : { ...item, tags: [] }));
}
