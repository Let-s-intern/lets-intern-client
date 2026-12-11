import 'server-only';

import { CatalogItem } from './catalog.server';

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
    catalog.find((item) => item.company && normalize(item.company) === rest)
      ?.company ?? null
  );
}
