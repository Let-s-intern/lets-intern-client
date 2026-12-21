const mockFetchJson = jest.fn();
jest.mock('@letscareer/api', () => ({
  fetchJson: (...args: unknown[]) => mockFetchJson(...args),
}));

import sitemap from './sitemap';

describe('sitemap', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://www.letscareer.co.kr';
    mockFetchJson.mockImplementation(
      async (url: string, init: { parse: (data: unknown) => unknown }) => {
        if (url.includes('/live-mentoring')) {
          // 같은 멘토가 개설을 두 번 열면 목록에 두 번 나온다
          return init.parse({
            openingList: [{ mentorId: 7 }, { mentorId: 7 }, { mentorId: 9 }],
          });
        }
        return init.parse({
          magnetList: [
            { id: 59, title: '렛츠콘 자료집', lastModifiedDate: null },
          ],
          blogList: [
            {
              id: 10,
              title: '자소서 쓰는 법',
              lastModifiedDate: '2026-11-01T10:00:00',
            },
          ],
          programList: [
            {
              programType: 'CHALLENGE',
              id: 3,
              title: '마케팅 챌린지',
              lastModifiedDate: null,
            },
          ],
        });
      },
    );
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  });

  it('서버가 고른 마그넷·블로그·프로그램 상세를 사이트 주소 규칙대로 넣는다', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual(
      expect.arrayContaining([
        'https://www.letscareer.co.kr/library/list',
        `https://www.letscareer.co.kr/library/59/${encodeURIComponent('렛츠콘-자료집')}`,
        `https://www.letscareer.co.kr/blog/10/${encodeURIComponent('자소서-쓰는-법')}`,
        `https://www.letscareer.co.kr/program/challenge/3/${encodeURIComponent('마케팅-챌린지')}`,
      ]),
    );
  });

  it('서버를 못 부르면 빌드를 깨지 않고 목록 페이지만 낸다', async () => {
    mockFetchJson.mockRejectedValue(new Error('getaddrinfo ENOTFOUND'));
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual([
      'https://www.letscareer.co.kr/',
      'https://www.letscareer.co.kr/program',
      'https://www.letscareer.co.kr/blog/list',
      'https://www.letscareer.co.kr/library/list',
      'https://www.letscareer.co.kr/mentors',
      'https://www.letscareer.co.kr/mentoring-event',
    ]);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('판매 중인 멘토링 상세를 멘토당 한 번만 넣는다', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual(
      expect.arrayContaining([
        'https://www.letscareer.co.kr/mentors',
        'https://www.letscareer.co.kr/mentoring-event',
      ]),
    );
    expect(urls.filter((url) => url.includes('/live-mentoring/'))).toEqual([
      'https://www.letscareer.co.kr/live-mentoring/7',
      'https://www.letscareer.co.kr/live-mentoring/9',
    ]);
  });

  it('멘토링 목록만 실패하면 나머지 주소는 그대로 낸다', async () => {
    mockFetchJson.mockImplementation(
      async (url: string, init: { parse: (data: unknown) => unknown }) => {
        if (url.includes('/live-mentoring')) throw new Error('500');
        return init.parse({
          magnetList: [],
          blogList: [{ id: 10, title: '글', lastModifiedDate: null }],
          programList: [],
        });
      },
    );
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.some((url) => url.includes('/blog/10/'))).toBe(true);
    expect(urls.some((url) => url.includes('/live-mentoring/'))).toBe(false);
    errorSpy.mockRestore();
  });

  it('수정일이 있으면 lastModified 로 넣는다', async () => {
    const blog = (await sitemap()).find((entry) =>
      entry.url.includes('/blog/10/'),
    );

    expect(blog?.lastModified).toEqual(new Date('2026-11-01T10:00:00'));
  });
});
