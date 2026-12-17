const SERVER_API = process.env.NEXT_PUBLIC_SERVER_API;
// 어드민에서 노출을 바꾸면 이 시간 안에 반영된다
const REVALIDATE_SECONDS = 60;

export type StaticPage = {
  slug: string;
  title: string | null;
  description: string | null;
  html: string;
};

/** 노출 중인 정적 페이지와 그 HTML. 없거나 실패하면 null → 호출한 쪽이 기존 페이지를 보여준다. */
export async function getStaticPage(slug: string): Promise<StaticPage | null> {
  try {
    const res = await fetch(`${SERVER_API}/static-page/${slug}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const info = (await res.json())?.data?.staticPageInfo;
    if (!info?.htmlUrl) return null;

    const htmlRes = await fetch(info.htmlUrl, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!htmlRes.ok) return null;

    return {
      slug,
      title: info.title ?? null,
      description: info.description ?? null,
      html: await htmlRes.text(),
    };
  } catch {
    return null;
  }
}
