import {
  fetchOpenPassPath,
  isPassEnded,
  withQuery,
} from '@/domain/all-in-one-pass/api/openPassPath';
import { allInOnePassLegacySections } from '@/domain/all-in-one-pass/flags';
import AllInOnePassLanding from '@/domain/all-in-one-pass/landing/AllInOnePassLanding';
import { redirect, unstable_rethrow } from 'next/navigation';

// [LC-3745] 마감된 패스 랜딩으로 들어오면 판매 중인 패스로 보낸다(하나면 그 랜딩, 여럿이면 목록).
// 판매 중인 패스는 여러 개여도 각자 연다. 쿼리(utm 등)는 그대로 넘긴다.
// 하위 경로(결제·대시보드)는 이 페이지를 거치지 않으니, 이미 산 사람의 이용 화면은 영향 없다.
// 어드민 목록의 '보기'는 ?preview=1 을 붙여 들어온다. 개설한 그 패스를 확인하는 용도라 보내지 않는다.
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const [query, isEnded, showLegacySections] = await Promise.all([
    searchParams,
    isPassEnded(Number(id)),
    // 플래그 평가가 실패해도 하드코딩 섹션은 숨긴다(기본 false)
    allInOnePassLegacySections().catch((error: unknown) => {
      unstable_rethrow(error);
      return false;
    }),
  ]);

  const isPreview = query.preview === '1';
  if (!isPreview && isEnded) {
    redirect(withQuery(await fetchOpenPassPath(), query));
  }

  return <AllInOnePassLanding showLegacySections={showLegacySections} />;
}
