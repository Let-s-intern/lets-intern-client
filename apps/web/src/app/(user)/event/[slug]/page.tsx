import { getStaticPage } from '@/domain/static-page/getStaticPage';
import StaticPageView from '@/domain/static-page/StaticPageView';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ slug: string }> };

// 어드민에서 노출을 바꾸면 1분 안에 반영된다
export const revalidate = 60;

// 미리 만들 주소는 없다. 처음 열릴 때 만들고 위 주기로 다시 만든다
export function generateStaticParams() {
  return [];
}

// 링크를 아는 사람만 여는 페이지라 검색에 노출하지 않는다
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getStaticPage((await params).slug);
  return {
    title: page?.title ?? '렛츠커리어',
    description: page?.description ?? undefined,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: Props) {
  const page = await getStaticPage((await params).slug);
  if (!page) notFound();
  return <StaticPageView page={page} fallbackTitle="렛츠커리어" />;
}
