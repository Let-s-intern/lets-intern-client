import { describe, expect, it, vi } from 'vitest';
import { feedItems, scheduleOf } from '@/common/doc/feed';
import { type Block, createBlock, type FeedType } from '@/common/doc/schema';
import { captureServerError } from '@/domain/errorlog/server/errorLog';
import { deadlineTag, getFeed } from './feed';

vi.mock('@/domain/errorlog/server/errorLog', () => ({
  captureServerError: vi.fn(),
}));

const now = Date.parse('2026-12-23T10:00:00+09:00');
const reply = (data: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json({ data }, { status }));
const program = (
  id: number,
  title: string,
  deadline: string | null,
  v?: number,
) => ({
  programInfo: {
    id,
    title,
    deadline,
    challengeVersionId: v ?? null,
    thumbnail: 'https://b.example.com/a.png',
  },
});

describe('getFeed', () => {
  it('챌린지는 버전을 합치고 마감이 가까운 순서로 놓는다', async () => {
    const request = reply({
      programList: [
        program(2, '[대학생 Ver.] 경험정리 39기', '2027-01-16T23:59:00', 27),
        program(2, '[경험자 Ver.] 경험정리 39기', '2027-01-16T23:59:00', 28),
        program(3, '[2027-상] 산업/기업 분석', '2026-12-28T23:59:00'),
        program(4, '끝난 챌린지', '2026-12-23T09:59:00'),
      ],
    });
    const items = await getFeed('challenge', request, now);
    expect(items.map((i) => [i.id, i.title, i.tags])).toEqual([
      ['3', '[2027-상] 산업/기업 분석', ['마감 D-5']],
      ['2', '경험정리 39기', ['마감 D-24']],
    ]);
    expect(decodeURIComponent(items[0].url)).toBe(
      'https://www.letscareer.co.kr/program/challenge/3/[2027-상]-산업-기업-분석',
    );
    expect(items[0].image).toContain('/_next/image?url=https%3A%2F%2F');
  });

  it('멘토링은 멘토 상세로 잇고 가장 낮은 가격을 보여준다', async () => {
    const [item] = await getFeed(
      'mentoring',
      reply({
        openingList: [
          {
            openingId: 6,
            mentorId: 99,
            title: '쥬디',
            thumbnail: null,
            mentorProfileImage: 'https://b.example.com/p.png',
            minimumPrice: 39000,
          },
        ],
      }),
      now,
    );
    expect(item).toMatchObject({
      url: 'https://www.letscareer.co.kr/live-mentoring/99',
      tags: ['39,000원부터'],
    });
    expect(item.image).toContain('p.png');
  });

  it('아직 공개 전인 글과 출시 알림은 뺀다', async () => {
    const blog = (id: number, displayDate: string) => ({
      blogThumbnailInfo: { id, title: `글 ${id}?`, thumbnail: '', displayDate },
    });
    const blogs = await getFeed(
      'blog',
      reply({
        blogInfos: [
          blog(1, '2026-12-24T00:00:00'),
          blog(2, '2026-12-22T00:00:00'),
        ],
      }),
      now,
    );
    expect(blogs.map((b) => b.id)).toEqual(['2']);
    expect(decodeURIComponent(blogs[0].url)).toMatch(/\/blog\/2\/글-2$/);
    const magnet = (magnetId: number, type: string) => ({
      magnetId,
      type,
      title: '자료',
      startDate: null,
      endDate: null,
    });
    const library = await getFeed(
      'library',
      reply({ magnetList: [magnet(1, 'LAUNCH_ALERT'), magnet(2, 'MATERIAL')] }),
      now,
    );
    expect(library.map((m) => m.id)).toEqual(['2']);
  });

  it('서버가 실패하거나 모양이 바뀌면 빈 목록을 주고 오류를 남긴다', async () => {
    expect(await getFeed('vod', reply({}, 500), now)).toEqual([]);
    expect(await getFeed('vod', reply({}), now)).toEqual([]);
    expect(captureServerError).toHaveBeenCalledTimes(2);
  });
});

it('마감일은 한국 날짜로 센다', () => {
  expect(deadlineTag('2026-12-23T23:59:00', now)).toBe('오늘 마감');
  expect(deadlineTag('2026-12-24T00:10:00', now)).toBe('마감 D-1');
  expect(deadlineTag('', now)).toBe('');
});

it('블럭 설정대로 숨기고 자른다', () => {
  const item = (id: string) => ({
    id,
    title: id,
    url: 'https://a.com',
    image: '',
    tags: ['마감 D-1'],
    start: '',
    end: '',
    upcoming: id === 'z',
    price: '',
    originalPrice: '',
  });
  const block = createBlock('live', {
    hidden: ['a'],
    count: 1,
    info: false,
  }) as Block<FeedType>;
  const feeds = { live: ['a', 'z', 'b', 'c'].map(item) };
  expect(feedItems(block, feeds)).toEqual([{ ...item('b'), tags: [] }]);
  Object.assign(block.data, { pick: true, picked: ['z', 'c', 'gone', 'b'] });
  expect(feedItems(block, feeds).map((i) => i.id)).toEqual(['c', 'b']);
  expect(feedItems(block, {})).toEqual([]);
});

it('모집 예정은 표시하고, 예약은 신청기간으로 맞춘다', async () => {
  const soon = program(5, '다음 기수', '2027-02-01T23:59:00');
  Object.assign(soon.programInfo, { beginning: '2027-01-05T10:00:00' });
  const [item] = await getFeed('live', reply({ programList: [soon] }), now);
  expect(item.upcoming).toBe(true);
  expect(scheduleOf(item)).toEqual({
    enabled: true,
    mode: 'range',
    start: '2027-01-05T10:00',
    end: '2027-02-01T23:59',
  });
  expect(scheduleOf({ start: '', end: item.end }).mode).toBe('hide');
  expect(scheduleOf({ start: '', end: '' }).enabled).toBe(false);
});
