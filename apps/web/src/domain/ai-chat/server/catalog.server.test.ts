/**
 * @jest-environment node
 */
import type { MagnetRow } from './catalog.server';

jest.mock('server-only', () => ({}));

const { getCatalog, toMagnetItems, toPublicItem } =
  require('./catalog.server') as typeof import('./catalog.server');

const NOW = new Date('2026-12-09T12:00:00');

function magnet(overrides: Partial<MagnetRow>): MagnetRow {
  return {
    magnetId: 1,
    type: 'FREE_TEMPLATE',
    title: '자유양식 이력서 템플릿',
    desktopThumbnail: 'https://img.example.com/1.png',
    startDate: '2026-01-01T00:00:00',
    endDate: '2027-01-01T00:00:00',
    ...overrides,
  };
}

describe('toMagnetItems', () => {
  it('노출 기간 밖의 무료 자료는 뺀다', () => {
    const items = toMagnetItems(
      [
        magnet({ magnetId: 1 }),
        magnet({ magnetId: 2, startDate: '2026-12-10T00:00:00' }),
        magnet({ magnetId: 3, endDate: '2026-12-01T00:00:00' }),
        magnet({ magnetId: 4, startDate: null, endDate: null }),
      ],
      NOW,
    );

    expect(items.map((i) => i.key)).toEqual(['G1', 'G4']);
  });

  it('시간대 없는 노출 기간은 KST 로 읽는다 (서버가 UTC 여도)', () => {
    const rows = [
      magnet({ magnetId: 1, startDate: '2026-12-10T00:00:00', endDate: null }),
      magnet({ magnetId: 2, startDate: null, endDate: '2026-12-09T23:59:00' }),
    ];

    // KST 12-10 00:30 = UTC 12-09 15:30. 1 은 시작했고 2 는 끝났다
    expect(
      toMagnetItems(rows, new Date('2026-12-09T15:30:00Z')).map((i) => i.key),
    ).toEqual(['G1']);
    // KST 12-09 23:30 = UTC 12-09 14:30. 1 은 아직이고 2 는 노출 중이다
    expect(
      toMagnetItems(rows, new Date('2026-12-09T14:30:00Z')).map((i) => i.key),
    ).toEqual(['G2']);
  });

  it('key·href·썸네일을 무료 자료 상세 경로에 맞추고 가격·기간은 비운다', () => {
    const [item] = toMagnetItems([magnet({ magnetId: 7 })], NOW);

    expect(item).toMatchObject({
      key: 'G7',
      kind: 'MAGNET',
      title: '자유양식 이력서 템플릿',
      href: `/library/7/${encodeURIComponent('자유양식-이력서-템플릿')}`,
      thumbnail: 'https://img.example.com/1.png',
      price: null,
      recruit: null,
      schedule: null,
      ref: { kind: 'MAGNET', id: 7 },
    });
  });

  it('유형별 설명과 검색어를 넣는다', () => {
    const items = toMagnetItems(
      [
        magnet({ magnetId: 1, type: 'FREE_TEMPLATE' }),
        magnet({ magnetId: 2, type: 'MATERIAL' }),
        magnet({ magnetId: 3, type: 'VOD' }),
        magnet({
          magnetId: 4,
          type: 'LAUNCH_ALERT',
          title: '자기소개서 2주 완성 챌린지',
        }),
      ],
      NOW,
    );

    expect(items.map((i) => i.description)).toEqual([
      '무료 템플릿',
      '무료 자료집',
      '무료 VOD',
      '출시알림 신청 — 다음 기수가 열리면 알림',
    ]);
    expect(items[0].searchText).toContain('양식');
    expect(items[1].searchText).toContain('자료');
    expect(items[3].searchText).toContain('자기소개서 2주 완성 챌린지');
    expect(items[3].searchText).toContain('출시알림');
  });
});

describe('getCatalog', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('프로그램은 유형 안에서 id 내림차순(최근 등록 먼저)으로, 유형 순서는 목록 그대로 넣는다', async () => {
    const programList = (
      [
        ['CHALLENGE', 3],
        ['VOD', 50],
        ['CHALLENGE', 10],
        ['VOD', 7],
      ] as const
    ).map(([programType, id]) => ({
      programInfo: { id, programType, title: `${programType} ${id}` },
    }));
    global.fetch = jest.fn(async (url: string) =>
      url.includes('/program?') && !url.includes('type=MEMBERSHIP')
        ? { ok: true, json: async () => ({ data: { programList } }) }
        : { ok: false },
    ) as unknown as typeof fetch;

    const catalog = await getCatalog();

    expect(catalog.map((i) => i.key)).toEqual([
      'P10-0',
      'P3-0',
      'P50-0',
      'P7-0',
    ]);
  });
});

describe('toPublicItem', () => {
  it('멘토 회사명 같은 서버 전용 필드는 응답에 싣지 않는다', () => {
    const item = toPublicItem({
      key: 'M1',
      kind: 'LIVE_MENTORING',
      title: '멘토링',
      description: '',
      thumbnail: null,
      href: '/live-mentoring/1',
      price: null,
      recruit: null,
      schedule: null,
      searchText: '멘토링',
      ref: { kind: 'LIVE_MENTORING', id: 1 },
      company: '와디즈',
    });

    expect(item).not.toHaveProperty('company');
    expect(item).not.toHaveProperty('searchText');
    expect(item).not.toHaveProperty('ref');
  });
});
