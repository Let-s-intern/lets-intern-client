import { z } from 'zod';
import type { FeedItem, Feeds } from '@/common/doc/feed';
import { FEED_TYPES, type BioDoc, type FeedType } from '@/common/doc/schema';
import { parseKst } from '@/common/doc/visibility';
import { captureServerError } from '@/domain/errorlog/server/errorLog';

const API =
  process.env.LETSCAREER_API_URL ??
  'https://3ccm7bgq1b.execute-api.ap-northeast-2.amazonaws.com/api/v1';
const SITE = 'https://www.letscareer.co.kr';
const KST = 9 * 3_600_000;
const DAY = 24 * 3_600_000;

const text = z
  .string()
  .nullish()
  .transform((v) => v?.trim() ?? '');

const programs = z.object({
  programList: z.array(
    z.object({
      programInfo: z.object({
        id: z.number(),
        challengeVersionId: z.number().nullish(),
        title: text,
        thumbnail: text,
        beginning: text,
        deadline: text,
      }),
    }),
  ),
});
const openings = z.object({
  openingList: z.array(
    z.object({
      openingId: z.number(),
      mentorId: z.number(),
      title: text,
      thumbnail: text,
      mentorProfileImage: text,
      minimumPrice: z.number().nullish(),
    }),
  ),
});
const blogs = z.object({
  blogInfos: z.array(
    z.object({
      blogThumbnailInfo: z.object({
        id: z.number(),
        title: text,
        thumbnail: text,
        displayDate: text,
      }),
    }),
  ),
});
const magnets = z.object({
  magnetList: z.array(
    z.object({
      magnetId: z.number(),
      type: z.string(),
      title: text,
      desktopThumbnail: text,
      startDate: text,
      endDate: text,
    }),
  ),
});

/** 원본은 장당 1MB 안팎이라 휴대폰 폭에 맞춰 줄인 것을 쓴다. */
function thumbnail(src: string): string {
  return src && `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;
}

/**
 * 웹의 상세 주소와 같은 규칙으로 만든다. 제목이 다르면 웹이 맞는 주소로
 * 넘기면서 UTM 을 떨어뜨린다.
 */
function detailUrl(path: string, title: string, drop = /$^/g): string {
  const slug = title.replace(/[ /]/g, '-').replace(drop, '').toLowerCase();
  return `${SITE}/${path}/${encodeURIComponent(slug)}`;
}

function card(
  id: number,
  title: string,
  image: string,
  url: string,
  tag = '',
): FeedItem {
  return {
    id: String(id),
    title,
    image: thumbnail(image),
    url,
    tags: tag ? [tag] : [],
    price: '',
    originalPrice: '',
    start: '',
    end: '',
    upcoming: false,
  };
}

const kstDay = (ms: number) => Math.floor((ms + KST) / DAY);

export function deadlineTag(deadline: string, now: number): string {
  if (!deadline) return '';
  const left = kstDay(parseKst(deadline)) - kstDay(now);
  return left > 0 ? `마감 D-${left}` : '오늘 마감';
}

function toPrograms(type: string, data: unknown, now: number): FeedItem[] {
  const seen = new Set<number>();
  return programs
    .parse(data)
    .programList.map((p) => p.programInfo)
    .filter((p) => !p.deadline || parseKst(p.deadline) > now)
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'))
    .filter((p) => !seen.has(p.id) && seen.add(p.id))
    .map((p) => {
      // 버전마다 한 줄씩 오므로 하나로 합치고, 제목 앞의 버전 표시를 뗀다
      const title = p.challengeVersionId
        ? p.title.replace(/^\[[^\]]*ver\.?\]\s*/i, '')
        : p.title;
      const item = card(
        p.id,
        title,
        p.thumbnail,
        detailUrl(`program/${type}/${p.id}`, title),
        deadlineTag(p.deadline, now),
      );
      return {
        ...item,
        start: p.beginning,
        end: p.deadline,
        upcoming: Boolean(p.beginning) && parseKst(p.beginning) > now,
      };
    });
}

const program = (type: string) => ({
  path: `/program?type=${type.toUpperCase()}&status=PROCEEDING&status=PREV&page=1&size=100`,
  parse: (data: unknown, now: number) => toPrograms(type, data, now),
});

const SOURCES: Record<
  FeedType,
  { path: string; parse: (data: unknown, now: number) => FeedItem[] }
> = {
  challenge: program('challenge'),
  live: program('live'),
  vod: program('vod'),
  guidebook: program('guidebook'),
  mentoring: {
    path: '/live-mentoring?page=1&size=100',
    parse: (data) =>
      openings
        .parse(data)
        .openingList.map((o) =>
          card(
            o.openingId,
            o.title,
            o.thumbnail || o.mentorProfileImage,
            `${SITE}/live-mentoring/${o.mentorId}`,
            o.minimumPrice
              ? `${o.minimumPrice.toLocaleString('ko-KR')}원부터`
              : '',
          ),
        ),
  },
  blog: {
    path: '/blog?page=1&size=40',
    parse: (data, now) =>
      blogs
        .parse(data)
        .blogInfos.map((b) => b.blogThumbnailInfo)
        .filter((b) => !b.displayDate || parseKst(b.displayDate) <= now)
        .map((b) =>
          card(
            b.id,
            b.title,
            b.thumbnail,
            detailUrl(`blog/${b.id}`, b.title, /[?#&]/g),
          ),
        ),
  },
  library: {
    path: '/magnet?page=1&size=100',
    parse: (data, now) =>
      magnets
        .parse(data)
        .magnetList.filter(
          (m) =>
            // 출시 알림은 웹의 자료집 목록에도 나오지 않는다
            m.type !== 'LAUNCH_ALERT' &&
            (!m.startDate || parseKst(m.startDate) <= now) &&
            (!m.endDate || parseKst(m.endDate) > now),
        )
        .map((m) =>
          card(
            m.magnetId,
            m.title,
            m.desktopThumbnail,
            detailUrl(`library/${m.magnetId}`, m.title, /[?#&]/g),
          ),
        ),
  },
};

/** 1분 동안 재사용한다. 서버가 멈추면 마지막으로 받은 목록을, 그것도 없으면 빈 목록을 쓴다. */
export async function getFeed(
  type: FeedType,
  request: typeof fetch = fetch,
  now = Date.now(),
): Promise<FeedItem[]> {
  const { path, parse } = SOURCES[type];
  try {
    const response = await request(API + path, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { data } = await response.json();
    return parse(data, now).filter((item) => item.title);
  } catch (e) {
    await captureServerError(
      `렛츠커리어 목록을 불러오지 못했습니다 (${type}): ${String(e).slice(0, 300)}`,
      '/feed',
    );
    return [];
  }
}

/** doc 을 주면 그 페이지에 놓인 블럭에 필요한 목록만 가져온다. */
export async function getFeeds(doc?: BioDoc): Promise<Feeds> {
  const types = FEED_TYPES.filter(
    (type) => !doc || doc.blocks.some((b) => b.type === type),
  );
  return Object.fromEntries(
    await Promise.all(types.map(async (t) => [t, await getFeed(t)])),
  );
}
