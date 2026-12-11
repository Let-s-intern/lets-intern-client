/**
 * @jest-environment node
 */
import type { CatalogItem } from './catalog.server';

jest.mock('server-only', () => ({}));

const { matchCompany } =
  require('./company.server') as typeof import('./company.server');

function mentoring(id: number, company?: string): CatalogItem {
  return {
    key: `M${id}`,
    kind: 'LIVE_MENTORING',
    title: `멘토 ${id} 1:1 LIVE 멘토링`,
    description: '',
    thumbnail: null,
    href: `/live-mentoring/${id}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText: '',
    ref: { kind: 'LIVE_MENTORING', id },
    company,
  };
}

const catalog = [mentoring(1, '하이퍼커넥트'), mentoring(2)];

describe('matchCompany', () => {
  it.each([
    ['와디즈', '와디즈'],
    ['CJ 채용', 'CJ'],
    ['넥슨 자소서', '넥슨'],
    ['에이피알 멘토링', '에이피알'],
    ['cj제일제당 채용공고', 'CJ'],
    ['삼성전자 신입 면접 준비', '삼성'],
    ['NEXON', '넥슨'],
  ])('%s → %s', (query, company) => {
    expect(matchCompany(query, catalog)).toBe(company);
  });

  it('멘토 대표 경력 회사명도 기업명으로 본다', () => {
    expect(matchCompany('하이퍼커넥트 멘토', catalog)).toBe('하이퍼커넥트');
  });

  it.each([
    '이력서',
    'PM 포트폴리오',
    '채용 공고',
    '넥슨 게임 기획자가 되고 싶은데 포트폴리오를 어떻게 준비해야 할까요?',
    '네이버랑 카카오 중에 어디가 나아요',
  ])('%s 는 기업명 검색이 아니다', (query) => {
    expect(matchCompany(query, catalog)).toBeNull();
  });
});
