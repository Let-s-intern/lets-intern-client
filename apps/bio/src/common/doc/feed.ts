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

export type Feeds = Partial<Record<FeedType, LinkItem[]>>;

export function isFeedBlock(block: Block): block is Block<FeedType> {
  return block.type in FEED_INFO;
}

/** 블럭 설정대로 숨길 것을 빼고 개수만큼 자른다. */
export function feedItems(block: Block<FeedType>, feeds: Feeds): LinkItem[] {
  const { hidden, count, info } = block.data;
  return (feeds[block.type] ?? [])
    .filter((item) => !hidden.includes(item.id))
    .slice(0, count)
    .map((item) => (info ? item : { ...item, tags: [] }));
}
