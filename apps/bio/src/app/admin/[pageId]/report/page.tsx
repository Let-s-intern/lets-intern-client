import { redirect } from 'next/navigation';
import { metaOf } from '@/common/doc/blockMeta';
import { blockLabel } from '@/common/doc/label';
import { isLoggedIn } from '@/domain/auth/server/session';
import { getPage } from '@/domain/page/server/repo';
import { ReportPanel } from '@/domain/report/ui/ReportPanel';
import { getDb } from '@/lib/db';

export default async function Page({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  // 레이아웃 검사와 별개로, 이 페이지도 문서를 직접 읽으므로 다시 확인한다
  if (!(await isLoggedIn())) redirect('/login');
  const { pageId } = await params;
  const page = await getPage(await getDb(), pageId);
  const labels = (page?.doc.blocks ?? []).map((block) => ({
    id: block.id,
    type: metaOf(block.type).name,
    label: blockLabel(block),
  }));
  return <ReportPanel pageId={pageId} labels={labels} />;
}
