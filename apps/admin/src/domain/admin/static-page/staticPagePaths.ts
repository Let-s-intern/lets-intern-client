// 서버·웹과 같은 규칙: 영문 소문자, 숫자, 하이픈 64자 이내
export const SLUG_PATTERN = /^[a-z0-9-]{1,64}$/;

// 웹이 어드민 우선으로 연결해 둔 기존 페이지. 그 밖의 하위주소는 /event/{slug} 로 열린다
const DEDICATED_PATHS: Record<string, string> = { bigfirm: '/bigfirm' };

export const webPathOf = (slug: string) =>
  DEDICATED_PATHS[slug] ?? `/event/${slug}`;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** 주소를 아는 사람만 열 수 있게 추측하기 어려운 꼬리를 붙인다 */
export function randomSlug(prefix = '') {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const tail = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return prefix ? `${prefix}-${tail}` : tail;
}
