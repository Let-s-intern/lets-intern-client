/**
 * 대시보드 입장 방식의 화면 값.
 * undefined 는 고치지 않음, null 은 대시보드 사용, 문자열은 노션으로 이동(빈 문자열은 아직 링크 입력 전)
 */
export type NotionUrlValue = string | null | undefined;

// 서버 NotionUrlPattern 과 같은 규칙
const NOTION_URL_REGEXP =
  /^https:\/\/([A-Za-z0-9-]+\.)*notion\.(site|so|com)(\/\S*)?$/;

/** 저장할 수 없으면 안내 문구, 저장할 수 있으면 null */
export const getNotionUrlError = (value: NotionUrlValue): string | null => {
  if (value === undefined || value === null) return null;
  if (!value.trim()) return '이동할 노션 링크를 입력해주세요.';
  if (!NOTION_URL_REGEXP.test(value.trim())) {
    return '노션 링크는 https:// 로 시작하는 노션 주소여야 합니다.';
  }
  return null;
};

export const toNotionUrlPayload = (
  value: NotionUrlValue,
): string | undefined =>
  value === undefined ? undefined : (value ?? '').trim();
