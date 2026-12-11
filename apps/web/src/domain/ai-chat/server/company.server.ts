import 'server-only';

import {
  AiChatJobLink,
  AiChatOgonggoSite,
  AiChatOgonggoSiteJob,
} from '../types/aiChat';
import { CatalogItem } from './catalog.server';
import { fetchCategoryLanding, pickLandingCards } from './categoryRoute.server';

/**
 * 코드에 둔 기업명. 분석 로그 검색어(CJ, 넥슨, 와디즈, 에이피알)와 주요 대기업·IT 기업이다.
 * 검색어가 별칭과 같으면 name 으로 바꿔 쓴다. 멘토 대표 경력 회사명은 카탈로그에서 따로 읽는다
 */
const COMPANIES: { name: string; aliases: string[] }[] = [
  {
    name: 'CJ',
    aliases: ['씨제이', 'CJ그룹', 'CJ제일제당', 'CJ ENM', 'CJ대한통운'],
  },
  { name: '넥슨', aliases: ['nexon'] },
  { name: '와디즈', aliases: ['wadiz'] },
  { name: '에이피알', aliases: ['APR'] },
  { name: '삼성', aliases: ['삼성전자', '삼성그룹', 'samsung'] },
  { name: '현대자동차', aliases: ['현대차', '현대자동차그룹', 'hyundai'] },
  {
    name: 'SK',
    aliases: ['SK그룹', 'SK하이닉스', 'SK텔레콤', 'SKT', '에스케이'],
  },
  { name: 'LG', aliases: ['LG전자', 'LG그룹', '엘지'] },
  { name: '롯데', aliases: ['롯데그룹', 'lotte'] },
  { name: '포스코', aliases: ['posco'] },
  { name: '한화', aliases: ['한화그룹', 'hanwha'] },
  { name: 'GS', aliases: ['GS그룹', 'GS리테일'] },
  { name: 'KT', aliases: ['케이티'] },
  { name: '신세계', aliases: ['이마트', 'shinsegae'] },
  { name: '아모레퍼시픽', aliases: ['아모레', 'amorepacific'] },
  { name: '올리브영', aliases: ['oliveyoung'] },
  { name: '네이버', aliases: ['naver'] },
  { name: '카카오', aliases: ['kakao'] },
  { name: '쿠팡', aliases: ['coupang'] },
  { name: '배달의민족', aliases: ['배민', '우아한형제들', 'woowahan'] },
  { name: '토스', aliases: ['toss', '비바리퍼블리카'] },
  { name: '당근', aliases: ['당근마켓', 'daangn'] },
  { name: '크래프톤', aliases: ['krafton'] },
  { name: '엔씨소프트', aliases: ['엔씨', 'ncsoft'] },
  { name: '넷마블', aliases: ['netmarble'] },
  { name: '하이브', aliases: ['hybe'] },
  { name: '무신사', aliases: ['musinsa'] },
  { name: '컬리', aliases: ['마켓컬리', 'kurly'] },
  { name: '야놀자', aliases: ['yanolja'] },
];

/** 기업명 말고 이것만 남아 있으면 기업명 검색으로 본다. 겹치면 긴 것을 먼저 지운다 */
const HELPER_WORDS = [
  '채용',
  '공고',
  '채용공고',
  '자소서',
  '자기소개서',
  '면접',
  '멘토',
  '멘토링',
  '취업',
  '인턴',
  '신입',
  '준비',
].sort((a, b) => b.length - a.length);

/**
 * 멘토 대표 경력 회사명은 실명 대신 "반도체 대기업", "광고대행사"처럼 적힌 것이 많다(2026-12-11 운영 19건 중 9건).
 * 이런 이름은 기업이 아니라서 기업명 검색으로 보지 않는다
 */
const GENERIC_COMPANY_WORDS = [
  '대기업',
  '계열사',
  '스타트업',
  '대행사',
  '외국계',
  '공기업',
  '중견',
  '네카라쿠배',
  '렛츠커리어',
];

/** 헤더의 오공고 링크(`common/layout/header/ogonggoHref.ts`)와 같은 주소. 그 파일은 로그인 store 를 불러 서버에서 쓰지 않는다 */
const OGONGGO_WEB_ORIGIN =
  process.env.NEXT_PUBLIC_OGONGGO_WEB_ORIGIN || 'https://ogonggo.co.kr';

/** 오공고 검색이 두 글자부터라 그보다 짧은 기업명은 보지 않는다 */
const MIN_COMPANY_LENGTH = 2;

function normalize(text: string) {
  return text.toLowerCase().replace(/[\s/·,.?!~]+/g, '');
}

/**
 * 검색어가 기업명 하나인지 본다. 보조어를 지우고 남은 말이 코드의 기업명·별칭이나
 * 멘토 대표 경력 회사명과 같으면 표준 기업명을, 아니면 null 을 돌려준다
 */
export function matchCompany(
  query: string,
  catalog: CatalogItem[],
): string | null {
  let rest = normalize(query);
  for (const word of HELPER_WORDS) rest = rest.split(word).join('');
  if (rest.length < MIN_COMPANY_LENGTH) return null;

  const known = COMPANIES.find((company) =>
    [company.name, ...company.aliases].some((name) => normalize(name) === rest),
  );
  if (known) return known.name;

  return (
    catalog.find(
      (item) =>
        item.company &&
        normalize(item.company) === rest &&
        !GENERIC_COMPANY_WORDS.some((word) => item.company!.includes(word)),
    )?.company ?? null
  );
}

/** 기업명 검색 카드 수. 3장이 안 되면 대기업 분류 랜딩으로 채운다 */
const COMPANY_CARD_MIN = 3;
const COMPANY_CARD_MAX = 6;
const FILL_CATEGORY_SLUG = 'large-corp';

/** 코드 목록의 기업이면 별칭까지, 멘토 회사명이면 그 이름 하나 */
function companyNames(company: string) {
  const known = COMPANIES.find((c) => c.name === company);
  return known ? [known.name, ...known.aliases] : [company];
}

/** 영문 기업명(SK, KT 등)은 SKT 안의 KT 처럼 다른 영단어 안에 섞여 걸리지 않게 단어 경계로 본다 */
function mentionsName(text: string, name: string) {
  const lowered = name.toLowerCase();
  if (/^[a-z0-9]+$/.test(lowered)) {
    return new RegExp(`(^|[^a-z0-9])${lowered}([^a-z0-9]|$)`).test(
      text.toLowerCase(),
    );
  }
  return normalize(text).includes(normalize(name));
}

/**
 * 기업명 검색 카드. 대표 경력 회사가 같은 1:1 LIVE 멘토링 → 제목·설명에 회사명이 있는
 * 프로그램·블로그 순이고, 3장이 안 되면 대기업 분류 랜딩 카드로 채운다. 최대 6장
 */
export async function findCompanyCards(
  catalog: CatalogItem[],
  company: string,
): Promise<CatalogItem[]> {
  const names = companyNames(company);
  const mentions = (text: string) =>
    names.some((name) => mentionsName(text, name));

  const mentorings = catalog.filter(
    (item) =>
      item.kind === 'LIVE_MENTORING' &&
      !!item.company &&
      mentions(item.company),
  );
  const others = catalog.filter(
    (item) =>
      item.kind !== 'LIVE_MENTORING' &&
      mentions(`${item.title} ${item.description}`),
  );

  const cards = new Map<string, CatalogItem>();
  const add = (items: CatalogItem[]) => {
    for (const item of items)
      if (!cards.has(item.key)) cards.set(item.key, item);
  };
  add([...mentorings, ...others]);

  if (cards.size < COMPANY_CARD_MIN) {
    const landing = await fetchCategoryLanding(FILL_CATEGORY_SLUG);
    if (landing) add(pickLandingCards(landing, catalog, false));
  }
  return [...cards.values()].slice(0, COMPANY_CARD_MAX);
}

interface OgonggoJobRow {
  id: number;
  companyName?: string | null;
  title?: string | null;
  logoUrl?: string | null;
  recruitmentType?: string | null;
  recruitmentEndAt?: string | null;
}

const OGONGGO_JOB_PREVIEW_COUNT = 3;
const OGONGGO_TIMEOUT_MS = 3000;
const OGONGGO_REVALIDATE_SECONDS = 600;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 마감 표시. 오공고 recruitmentEndAt 은 KST 시각이라 날짜만 KST 오늘과 비교한다 */
export function toDeadlineLabel(
  row: Pick<OgonggoJobRow, 'recruitmentType' | 'recruitmentEndAt'>,
  now: Date,
) {
  if (row.recruitmentType !== 'PERIOD' || !row.recruitmentEndAt) return '상시';
  const end = Date.parse(`${row.recruitmentEndAt.slice(0, 10)}T00:00:00Z`);
  const todayKst = Date.parse(
    `${new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)}T00:00:00Z`,
  );
  const days = Math.round((end - todayKst) / DAY_MS);
  return days <= 0 ? '오늘 마감' : `D-${days}`;
}

/**
 * 오공고에서 그 회사의 모집 중 공고를 찾는다. 오공고 검색어는 자격 요건까지 보므로("네이버 블로그 운영 경험")
 * 회사명이 맞는 공고만 남긴다. 한 건도 없거나 부르지 못하면 null 이라 화면에 링크를 띄우지 않는다
 */
export async function findOgonggoJobs(
  company: string,
  now = new Date(),
): Promise<AiChatJobLink | null> {
  const params = new URLSearchParams({
    keyword: company,
    recruitmentStatus: 'RECRUITING',
    size: '50',
  });
  try {
    const res = await fetch(
      `${new URL('/api/v1/jobs', OGONGGO_WEB_ORIGIN)}?${params}`,
      {
        next: { revalidate: OGONGGO_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(OGONGGO_TIMEOUT_MS),
      },
    );
    if (!res.ok) return null;
    const rows: OgonggoJobRow[] = (await res.json())?.data?.items ?? [];
    const names = companyNames(company);
    const matched = rows.filter(
      (row) =>
        !!row.companyName &&
        names.some((name) => mentionsName(row.companyName!, name)),
    );
    if (matched.length === 0) return null;

    const jobHref = (row: OgonggoJobRow) =>
      new URL(`/jobs/${row.id}`, OGONGGO_WEB_ORIGIN).toString();
    return {
      company,
      count: matched.length,
      href: `${new URL('/', OGONGGO_WEB_ORIGIN)}?q=${encodeURIComponent(company)}`,
      logoUrl: matched.find((row) => row.logoUrl)?.logoUrl ?? null,
      jobs: matched.slice(0, OGONGGO_JOB_PREVIEW_COUNT).map((row) => ({
        title: row.title ?? '',
        companyName: row.companyName ?? company,
        href: jobHref(row),
        deadlineLabel: toDeadlineLabel(row, now),
      })),
    };
  } catch (error) {
    console.error('[ai-chat] 오공고 공고 조회 실패', error);
    return null;
  }
}

/** "공고", "채용공고", "인턴 공고 어디서 봐", "채용 정보 사이트" 처럼 채용공고를 찾는 질문 */
const JOB_SEARCH_PATTERN = /공고|채용\s*(정보|사이트|소식)|구인/;

export function isJobSearch(query: string) {
  return JOB_SEARCH_PATTERN.test(query);
}

/** 오늘의 공고 첫 화면 추천에서 미리 볼 공고. 첫 화면 순서대로, 같은 회사는 한 번만 */
function pickSitePreview(
  rows: OgonggoJobRow[],
  now: Date,
): AiChatOgonggoSiteJob[] {
  const seen = new Set<string>();
  const picked: AiChatOgonggoSiteJob[] = [];
  for (const row of rows) {
    if (!row.companyName || !row.title || seen.has(row.companyName)) continue;
    seen.add(row.companyName);
    picked.push({
      title: row.title,
      companyName: row.companyName,
      href: new URL(`/jobs/${row.id}`, OGONGGO_WEB_ORIGIN).toString(),
      deadlineLabel: toDeadlineLabel(row, now),
      logoUrl: row.logoUrl ?? null,
    });
    if (picked.length === OGONGGO_JOB_PREVIEW_COUNT) break;
  }
  return picked;
}

/**
 * 오늘의 공고 첫 화면 추천. 모집 중 공고 수와 첫 화면 앞쪽 공고 몇 건을 오공고에서 받아 오고,
 * 못 받아도 링크는 보낸다
 */
export async function findOgonggoSite(
  now = new Date(),
): Promise<AiChatOgonggoSite> {
  const href = `${new URL('/', OGONGGO_WEB_ORIGIN)}?${new URLSearchParams({
    utm_source: 'letscareer',
    utm_medium: 'referral',
    utm_campaign: 'ai_search',
  })}`;
  const empty: AiChatOgonggoSite = { href, openCount: null, jobs: [] };
  try {
    const params = new URLSearchParams({
      recruitmentStatus: 'RECRUITING',
      size: '20',
    });
    const res = await fetch(
      `${new URL('/api/v1/jobs', OGONGGO_WEB_ORIGIN)}?${params}`,
      {
        next: { revalidate: OGONGGO_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(OGONGGO_TIMEOUT_MS),
      },
    );
    if (!res.ok) return empty;
    const data = (await res.json())?.data;
    const total = data?.pageInfo?.totalElements;
    return {
      href,
      openCount: typeof total === 'number' && total > 0 ? total : null,
      jobs: pickSitePreview(data?.items ?? [], now),
    };
  } catch (error) {
    console.error('[ai-chat] 오공고 공고 수 조회 실패', error);
    return empty;
  }
}
