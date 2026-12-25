import type {
  ProgramCategoryTarget,
  ProgramCategoryTargetType,
  PublicProgramCategoryGroup,
} from '@/api/program-category/programCategory';
import { SHOW_LIVE_MENTORING_NAV } from '@/domain/live-mentoring/constants';
import dayjs from '@/lib/dayjs';

export const CATEGORY_QUERY_KEY = 'categoryId';
export const TYPE_QUERY_KEY = 'type';
export const STATUS_QUERY_KEY = 'status';

/** 모집 상태 탭. 값은 예전 목록 주소(`?status=PROCEEDING`)와 같다 */
export const CATALOG_STATUSES = [
  { key: null, label: '전체' },
  { key: 'PROCEEDING', label: '모집 중' },
  { key: 'PREV', label: '모집 예정' },
  { key: 'POST', label: '모집 종료' },
] as const;
export type CatalogStatus = 'PROCEEDING' | 'PREV' | 'POST';

/**
 * 상품 유형 칩. "전체" 없이 하나씩 고르고 기본은 챌린지.
 * 무료 자료집은 목록에서 뺀다. 가이드북은 챌린지 안의 선택지이면서 독립 상품이기도 해서
 * 2026-11-25 에 칩으로 되살렸다 (prd-프로그램-목록-필터-개편 4장의 결정을 되돌림)
 */
const ALL_CATALOG_TYPES: {
  key: ProgramCategoryTargetType;
  label: string;
}[] = [
  { key: 'CHALLENGE', label: '챌린지' },
  { key: 'LIVE', label: 'LIVE 클래스' },
  { key: 'VOD', label: 'VOD 클래스' },
  { key: 'GUIDEBOOK', label: '가이드북' },
  { key: 'LIVE_MENTORING', label: '1:1 LIVE 멘토링' },
  { key: 'MEMBERSHIP', label: '올인원 패스' },
];

export const CATALOG_TYPES = ALL_CATALOG_TYPES.filter(
  // 멘토링 출시 전에는 유형 칩과 목록에서 뺀다 (live-mentoring/constants.ts)
  (type) => SHOW_LIVE_MENTORING_NAV || type.key !== 'LIVE_MENTORING',
);

export const DEFAULT_CATALOG_TYPE: ProgramCategoryTargetType = 'CHALLENGE';

/** 목록에 보이지 않는 유형. 블로그는 상품이 아니다 */
const HIDDEN_TYPES: ProgramCategoryTargetType[] = [
  'BLOG',
  'MAGNET',
  ...(SHOW_LIVE_MENTORING_NAV ? [] : (['LIVE_MENTORING'] as const)),
];

/** 예전 `?jobCategory=` 링크 → 노출 분류 키(slug) */
const LEGACY_JOB_SLUG: Record<string, string> = {
  MARKETING: 'marketing',
  HR: 'hr',
  LARGE_COMPANY: 'large-corp',
};

export interface CatalogQuery {
  categoryIds: number[];
  type: ProgramCategoryTargetType;
  status?: CatalogStatus | null;
}

/**
 * 주소의 필터를 읽는다. 없는 카테고리 id 는 버린다.
 * 예전 링크도 받는다: `?jobCategory=MARKETING` 은 마케팅 카테고리로,
 * `?classification=` 은 무시한다
 */
export const parseCatalogQuery = (
  params: URLSearchParams,
  groups: PublicProgramCategoryGroup[],
): CatalogQuery => {
  const categories = groups.flatMap((g) => g.categoryList);
  const known = new Set(categories.map((c) => c.id));

  const ids = params
    .getAll(CATEGORY_QUERY_KEY)
    .map(Number)
    .filter((id) => known.has(id));
  params.getAll('jobCategory').forEach((job) => {
    const slug = LEGACY_JOB_SLUG[job];
    const category = slug && categories.find((c) => c.slug === slug);
    if (category) ids.push(category.id);
  });

  const typeKeys = CATALOG_TYPES.map((t) => t.key);
  const type =
    params
      .getAll(TYPE_QUERY_KEY)
      .find((t): t is ProgramCategoryTargetType =>
        typeKeys.includes(t as ProgramCategoryTargetType),
      ) ?? DEFAULT_CATALOG_TYPE;

  const statusParam = params.get(STATUS_QUERY_KEY);
  const status =
    CATALOG_STATUSES.find((s) => s.key && s.key === statusParam)?.key ?? null;

  return { categoryIds: [...new Set(ids)], type, status };
};

export const toCatalogSearch = ({
  categoryIds,
  type,
  status,
}: CatalogQuery) => {
  const params = new URLSearchParams();
  categoryIds.forEach((id) => params.append(CATEGORY_QUERY_KEY, String(id)));
  // 기본(챌린지)은 주소에 안 남긴다
  if (type !== DEFAULT_CATALOG_TYPE) params.set(TYPE_QUERY_KEY, type);
  if (status) params.set(STATUS_QUERY_KEY, status);
  return params.toString();
};

export type RecruitStatus = 'OPEN' | 'UPCOMING' | 'CLOSED' | 'ALWAYS';

/** 모집 기간으로 상태를 정한다. 모집 기간이 없으면(VOD·자료집·멘토링) 상시 */
export const getRecruitStatus = (
  target: ProgramCategoryTarget,
  now = dayjs(),
): RecruitStatus => {
  if (!target.deadline) return 'ALWAYS';
  if (now.isAfter(target.deadline)) return 'CLOSED';
  if (target.beginning && now.isBefore(target.beginning)) return 'UPCOMING';
  return 'OPEN';
};

const STATUS_ORDER: Record<RecruitStatus, number> = {
  OPEN: 0,
  UPCOMING: 1,
  ALWAYS: 2,
  CLOSED: 3,
};

/** 모집 중에는 상시 신청 상품(VOD·자료집·멘토링)도 넣는다 */
const STATUS_MATCH: Record<CatalogStatus, RecruitStatus[]> = {
  PROCEEDING: ['OPEN', 'ALWAYS'],
  PREV: ['UPCOMING'],
  POST: ['CLOSED'],
};

/**
 * 분류 필터에 보일 분류 id. 멘토링이 아닌 목록 상품이 하나라도 붙은 분류만 남긴다.
 * 멘토링 키워드용으로만 쓰는 분류(LC-3772)가 프로그램 필터에 뜨지 않게 하려는 것이다.
 * 이미 고른 분류는 풀 수 있게 남긴다
 */
export const getCatalogCategoryIds = (
  allTargets: ProgramCategoryTarget[],
  selectedIds: number[],
) =>
  new Set([
    ...allTargets
      .filter(
        (t) =>
          !HIDDEN_TYPES.includes(t.targetType) &&
          t.targetType !== 'LIVE_MENTORING',
      )
      .flatMap((t) => t.categoryIds),
    ...selectedIds,
  ]);

/**
 * 숨길 유형을 빼고, 고른 유형만 남기고, 어드민에서 정한 카드 → 모집 중 → 모집 예정 → 상시 → 마감 순으로.
 * 마감된 카드는 순서를 정했어도 맨 뒤다
 */
export const filterCatalogTargets = (
  targets: ProgramCategoryTarget[],
  type: ProgramCategoryTargetType,
  now = dayjs(),
  status: CatalogStatus | null = null,
) =>
  targets
    .filter((t) => !HIDDEN_TYPES.includes(t.targetType))
    .filter((t) => t.targetType === type)
    .filter(
      (t) => !status || STATUS_MATCH[status].includes(getRecruitStatus(t, now)),
    )
    .map((t, index) => {
      const recruitStatus = getRecruitStatus(t, now);
      return {
        t,
        index,
        closed: Number(recruitStatus === 'CLOSED'),
        displayOrder: t.displayOrder ?? Number.MAX_SAFE_INTEGER,
        order: STATUS_ORDER[recruitStatus],
      };
    })
    .sort(
      (a, b) =>
        a.closed - b.closed ||
        a.displayOrder - b.displayOrder ||
        a.order - b.order ||
        a.index - b.index,
    )
    .map(({ t }) => t);

/**
 * 챌린지 카드 제목. 같은 챌린지는 버전·기수와 관계없이 한 장이므로
 * `Ver.` 가 든 대괄호와 뒤의 `N기 …` 만 뗀다. 다른 대괄호는 남긴다. 패턴이 없으면 그대로
 */
export const getCatalogTitle = (target: ProgramCategoryTarget) => {
  if (target.targetType !== 'CHALLENGE') return target.title;
  return (
    target.title
      .replace(/\s*\[[^\]]*\bver\b[^\]]*\]\s*/gi, ' ')
      .replace(/\s*\d+기(\s.*)?$/, '')
      .trim() || target.title
  );
};
