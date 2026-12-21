// 서버·웹과 같은 규칙: 영문 소문자, 숫자, 하이픈 64자 이내
export const SLUG_PATTERN = /^[a-z0-9-]{1,64}$/;

/** 웹이 어드민 우선으로 연결해 둔 기존 페이지. 고르면 그 페이지를 업로드 HTML 로 바꾼다 */
export const DEDICATED_PAGES = [
  { slug: 'bigfirm', label: '시즌 이벤트', path: '/mentoring-event' },
] as const;

export const dedicatedPageOf = (slug: string) =>
  DEDICATED_PAGES.find((page) => page.slug === slug);

/** 기존 페이지가 아니면 /event/{slug} 로 열린다 */
export const webPathOf = (slug: string) =>
  dedicatedPageOf(slug)?.path ?? `/event/${slug}`;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** 주소를 아는 사람만 열 수 있게 추측하기 어려운 꼬리를 붙인다 */
export function randomSlug(prefix = '') {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const tail = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return prefix ? `${prefix}-${tail}` : tail;
}
