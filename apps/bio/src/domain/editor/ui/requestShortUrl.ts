const FAILED = '단축 URL을 만들지 못했습니다';

/** 단축 URL 을 만들어 돌려준다. 실패하면 화면에 보일 문구를 담아 던진다. */
export async function requestShortUrl(
  url: string,
  tags: string[],
): Promise<string> {
  const response = await fetch('/api/short-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, tags }),
  }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (!response?.ok || !result?.shortUrl) {
    throw new Error(result?.message || FAILED);
  }
  return result.shortUrl;
}
