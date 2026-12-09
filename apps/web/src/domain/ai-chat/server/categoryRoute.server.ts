import 'server-only';

import { CatalogItem, fetchServerData } from './catalog.server';

/**
 * 검색어 별칭 → 분류 랜딩 slug. 메뉴 이름과 분석 로그 검색어로 만든다.
 * 공백·문장부호를 지운 소문자 기준이라 별칭에도 공백을 넣지 않는다
 */
const CATEGORY_ALIASES: [alias: string, slug: string][] = [
  ['이력서', 'resume'],
  ['레쥬메', 'resume'],
  ['자소서', 'personal-statement'],
  ['자기소개서', 'personal-statement'],
  ['포폴', 'portfolio'],
  ['포트폴리오', 'portfolio'],
  ['경험정리', 'experience'],
  ['대기업자소서', 'large-corp'],
  ['대기업자기소개서', 'large-corp'],
  ['인적성', 'aptitude'],
  ['gsat', 'aptitude'],
  ['적성검사', 'aptitude'],
  ['면접', 'interview'],
  ['hr', 'hr'],
  ['인사', 'hr'],
  ['마케팅', 'marketing'],
  ['마케터', 'marketing'],
  ['pm', 'pm'],
  ['po', 'pm'],
  ['기획', 'pm'],
  ['서비스기획', 'pm'],
];

/** 별칭이 겹치면 긴 것을 먼저 지운다 (대기업자소서 > 자소서) */
const ALIASES_LONGEST_FIRST = [...CATEGORY_ALIASES].sort(
  (a, b) => b[0].length - a[0].length,
);

/** 별칭 말고 이것만 남아 있으면 분류 검색어로 본다 */
const HELPER_WORDS = [
  '자료집',
  '자료',
  '양식',
  '템플릿',
  '챌린지',
  '준비',
  '쓰는법',
  '작성법',
];

/** 무료 자료(MAGNET)를 먼저 찾는 검색어 */
const FREE_WORDS = ['양식', '템플릿', '자료'];

/**
 * 짧은 검색어가 분류 랜딩 하나와 맞는지 본다. 별칭과 보조어를 지우고 남는 말이 있으면
 * 상황 설명형 질문으로 보고 null 을 돌려준다. 분류가 둘이면 먼저 나온 것을 쓴다
 */
function normalize(text: string) {
  return text.toLowerCase().replace(/[\s/·,.?!~]+/g, '');
}

export function matchCategorySlug(
  query: string,
): { slug: string; wantsFree: boolean } | null {
  const normalized = normalize(query);
  let rest = normalized;
  let first: { slug: string; index: number } | null = null;

  for (const [alias, slug] of ALIASES_LONGEST_FIRST) {
    let index = rest.indexOf(alias);
    while (index >= 0) {
      if (!first || index < first.index) first = { slug, index };
      // 자리를 공백으로 남겨 뒤 별칭의 위치가 밀리지 않게 한다
      rest = `${rest.slice(0, index)}${' '.repeat(alias.length)}${rest.slice(index + alias.length)}`;
      index = rest.indexOf(alias);
    }
  }
  if (!first) return null;

  for (const word of HELPER_WORDS) rest = rest.split(word).join('');
  if (rest.trim() !== '') return null;

  return {
    slug: first.slug,
    wantsFree: FREE_WORDS.some((word) => normalized.includes(word)),
  };
}

interface LandingTarget {
  targetType: string;
  targetId: number;
  mentorId?: number | null;
}

/** GET /program-category/landing/{slug} 응답 중 카드 고르기에 쓰는 부분 */
export interface CategoryLanding {
  sectionList: {
    displayType?: string | null;
    targetList: LandingTarget[];
  }[];
}

const LANDING_CARD_COUNT = 3;

/** 카탈로그처럼 10분 캐시한다. 실패하면 null */
export function fetchCategoryLanding(slug: string) {
  return fetchServerData<CategoryLanding>(`/program-category/landing/${slug}`);
}

/**
 * 랜딩 섹션의 상품을 카탈로그 항목에 이어 카드 3장을 고른다. FEATURED 섹션을 먼저 펼치고
 * 카탈로그에 없는 상품(마감 등)과 블로그는 뺀다. wantsFree 면 무료 자료 하나를 맨 앞에 둔다
 */
export function pickLandingCards(
  landing: CategoryLanding,
  catalog: CatalogItem[],
  wantsFree: boolean,
): CatalogItem[] {
  const byRef = new Map<string, CatalogItem>();
  for (const item of catalog) {
    const ref = `${item.ref.kind}:${item.ref.id}`;
    if (!byRef.has(ref)) byRef.set(ref, item);
  }

  const sections = [
    ...landing.sectionList.filter((s) => s.displayType === 'FEATURED'),
    ...landing.sectionList.filter((s) => s.displayType !== 'FEATURED'),
  ];
  const items = new Map<string, CatalogItem>();
  for (const target of sections.flatMap((s) => s.targetList)) {
    if (target.targetType === 'BLOG') continue;
    // 멘토링 target 의 targetId 는 개설 id 와 다르다. 카탈로그 ref.id 와 같은 mentorId 로 잇는다
    const id =
      target.targetType === 'LIVE_MENTORING'
        ? target.mentorId
        : target.targetId;
    const item = byRef.get(`${target.targetType}:${id}`);
    if (item) items.set(item.key, item);
  }

  const picked = [...items.values()];
  const paid = picked.filter((item) => item.kind !== 'MAGNET');
  const magnets = picked.filter((item) => item.kind === 'MAGNET');
  const ordered = wantsFree
    ? [...magnets.slice(0, 1), ...paid, ...magnets.slice(1)]
    : [...paid, ...magnets];
  return ordered.slice(0, LANDING_CARD_COUNT);
}

/**
 * 마감된 챌린지를 찾을 때 띄울 그 분류의 출시알림. 제목에서 가장 긴 별칭으로 분류를 정해
 * "대기업 자기소개서" 출시알림이 자기소개서 분류에 섞이지 않게 한다
 */
export function findLaunchAlert(catalog: CatalogItem[], slug: string) {
  return catalog.find((item) => {
    if (item.kind !== 'MAGNET' || !item.description.startsWith('출시알림')) {
      return false;
    }
    const title = normalize(item.title);
    const alias = ALIASES_LONGEST_FIRST.find(([a]) => title.includes(a));
    return alias?.[1] === slug;
  });
}

/** 첫 질문이 분류 하나와 맞으면 그 랜딩에서 카드를 고른다. 안 맞거나 랜딩 조회가 실패하면 null */
export async function findCategoryCards(
  catalog: CatalogItem[],
  query: string,
): Promise<{ slug: string; items: CatalogItem[] } | null> {
  const match = matchCategorySlug(query);
  if (!match) return null;
  const landing = await fetchCategoryLanding(match.slug);
  if (!landing) return null;
  let items = pickLandingCards(landing, catalog, match.wantsFree);
  // 챌린지를 찾는데 모집 중인 챌린지가 없으면 출시알림을 맨 앞에 둔다
  if (
    normalize(query).includes('챌린지') &&
    !items.some((item) => item.kind === 'CHALLENGE')
  ) {
    const alert = findLaunchAlert(catalog, match.slug);
    if (alert) items = [alert, ...items].slice(0, LANDING_CARD_COUNT);
  }
  return items.length > 0 ? { slug: match.slug, items } : null;
}
