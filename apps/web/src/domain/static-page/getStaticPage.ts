const SERVER_API = process.env.NEXT_PUBLIC_SERVER_API;
// 어드민에서 노출을 바꾸면 이 시간 안에 반영된다
const REVALIDATE_SECONDS = 60;

export type StaticPage = {
  id: number;
  slug: string;
  title: string | null;
  description: string | null;
  html: string;
  /** 업로드한 HTML 파일 이름. 올릴 때마다 달라 같은 주소에서 HTML 을 교체해도 통계가 갈린다 */
  version: string;
};

// 서버의 slug 규칙과 같다. 어긋나는 주소는 서버에 묻지 않는다
const SLUG_PATTERN = /^[a-z0-9-]{1,64}$/;

async function fetchOk(url: string) {
  const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
  if (!res.ok) throw new Error(`정적 페이지 조회 실패 ${res.status}: ${url}`);
  return res;
}

async function load(slug: string): Promise<StaticPage | null> {
  const res = await fetchOk(`${SERVER_API}/static-page/${slug}`);
  const info = (await res.json())?.data?.staticPageInfo;
  if (!info?.htmlUrl) return null;

  const html = await (await fetchOk(info.htmlUrl)).text();
  return {
    id: info.id,
    slug,
    title: info.title ?? null,
    description: info.description ?? null,
    html,
    version: info.htmlUrl
      .split('/')
      .pop()
      .replace(/\.html$/i, ''),
  };
}

/**
 * 노출 중인 정적 페이지와 그 HTML. 노출 중인 것이 없으면 null → 호출한 쪽이 기존 페이지나 404 를 보여준다.
 * 조회에 실패하면 한 번 더 해 보고 그래도 안 되면 던진다. null 로 돌려주면 노출 중인데도 기존 페이지가
 * 캐시되어 모두에게 보인다. 던지면 Next 가 마지막으로 만든 화면을 계속 보여주고 다음 요청에 다시 만든다.
 * 빌드 중에는 던지면 배포가 막히므로 null 로 두고, 배포 뒤 첫 갱신에서 바로잡는다.
 */
export async function getStaticPage(slug: string): Promise<StaticPage | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    return await load(slug).catch(() => load(slug));
  } catch (error) {
    if (process.env.NEXT_PHASE === 'phase-production-build') return null;
    throw error;
  }
}
