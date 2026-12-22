/** Shlink 5 REST API v3. 문서: https://api-spec.shlink.io */
export interface ShlinkConfig {
  baseUrl: string;
  apiKey: string;
}
export interface Failure {
  message: string;
  status: number;
  /** 화면에는 보이지 않고 에러 로그에만 남기는 이유 */
  detail?: string;
}

const BAD_KEY: Failure = {
  message: '단축 URL 서버의 API 키를 확인해 주세요',
  status: 400,
};

function call(
  { baseUrl, apiKey }: ShlinkConfig,
  path: string,
  request: typeof fetch,
  body?: object,
) {
  return request(`${baseUrl}/rest/v3${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': apiKey },
    body: body && JSON.stringify(body),
    // 키가 다른 주소로 넘어가지 않게 한다
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
}

const denied = (response: Response) =>
  response.status === 401 || response.status === 403;

/** 저장하기 전에 주소와 키가 맞는지 목록을 한 건 불러 본다. 맞으면 null. */
export async function checkConfig(
  config: ShlinkConfig,
  request: typeof fetch = fetch,
): Promise<Failure | null> {
  try {
    const response = await call(config, '/short-urls?itemsPerPage=1', request);
    if (denied(response)) return BAD_KEY;
    if (response.ok && (await response.json()).shortUrls) return null;
  } catch {
    // 아래에서 같은 안내로 처리한다
  }
  return { message: '단축 URL 서버에 연결하지 못했습니다', status: 400 };
}

/** Shlink 목록에서 어디서 만든 링크인지 알아보게 붙이는 태그. 쉼표는 태그 구분자라 뺀다. */
export function toTags(labels: string[]): string[] {
  const clean = labels.map((l) => l.replace(/[,\s]+/g, ' ').trim());
  return [...new Set(['bio', ...clean.filter(Boolean)])];
}

export async function shorten(
  longUrl: string,
  tags: string[],
  config: ShlinkConfig,
  request: typeof fetch = fetch,
): Promise<{ shortUrl: string } | Failure> {
  if (!config.baseUrl || !config.apiKey) {
    return {
      message: '개발자 설정에서 단축 URL 서버를 먼저 연결해 주세요',
      status: 400,
    };
  }
  if (new URL(longUrl).host === new URL(config.baseUrl).host) {
    return { message: '이미 단축된 주소입니다', status: 400 };
  }
  let detail: string;
  try {
    // 주소와 태그가 같으면 이미 만든 것을 돌려받는다
    const response = await call(config, '/short-urls', request, {
      longUrl,
      findIfExists: true,
      // 짧은 주소에 붙은 UTM 을 원래 주소까지 넘긴다
      forwardQuery: true,
      tags: toTags(tags),
    });
    if (denied(response)) return BAD_KEY;
    const result = response.ok ? await response.json() : null;
    if (typeof result?.shortUrl === 'string') {
      return { shortUrl: result.shortUrl };
    }
    detail = `HTTP ${response.status}`;
  } catch (e) {
    detail = String(e);
  }
  return {
    message: '단축 URL을 만들지 못했습니다. 다시 시도해 주세요',
    status: 502,
    detail,
  };
}
