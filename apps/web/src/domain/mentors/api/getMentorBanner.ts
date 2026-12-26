// 어드민에서 배너를 바꾸면 이 시간 안에 반영된다
const REVALIDATE_SECONDS = 60;

export type MentorBanner = {
  title: string | null;
  landingUrl: string | null;
  pcImgUrl: string;
  mobileImgUrl: string;
};

type CommonBannerItem = {
  agentType: 'PC' | 'MOBILE';
  title?: string | null;
  landingUrl?: string | null;
  fileUrl?: string | null;
};

/** 노출 중인 멘토 페이지 배너 중 최신 1개. 없거나 실패하면 null → 호출한 쪽이 기본 배너를 보여준다. */
export async function getMentorBanner(): Promise<MentorBanner | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_API}/common-banner?type=MENTOR`,
      { next: { revalidate: REVALIDATE_SECONDS } },
    );
    if (!res.ok) return null;

    // 서버가 최신 등록순으로 준다. 응답에 배너 id 가 없어 제목과 링크로 PC·모바일 짝을 찾는다
    const list: CommonBannerItem[] =
      (await res.json())?.data?.commonBannerList ?? [];
    const latest = list[0];
    if (!latest) return null;

    const findImgUrl = (agentType: CommonBannerItem['agentType']) =>
      list.find(
        (item) =>
          item.agentType === agentType &&
          item.title === latest.title &&
          item.landingUrl === latest.landingUrl,
      )?.fileUrl;
    const pcImgUrl = findImgUrl('PC');
    const mobileImgUrl = findImgUrl('MOBILE');
    if (!pcImgUrl || !mobileImgUrl) return null;

    return {
      title: latest.title ?? null,
      landingUrl: latest.landingUrl ?? null,
      pcImgUrl,
      mobileImgUrl,
    };
  } catch {
    return null;
  }
}
