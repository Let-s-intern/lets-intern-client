import BigfirmPage from '@/domain/bigfirm/BigfirmPage';
import { prepareStaticHtml } from '@/domain/static-page/frameBridge';
import { getStaticPage } from '@/domain/static-page/getStaticPage';
import StaticPageFrame from '@/domain/static-page/StaticPageFrame';
import type { Metadata } from 'next';

const title = '렛츠커리어 | 대기업 현직 멘토 1:1 멘토링';
const description =
  '또 떨어지기 전, 내 직무와 가까운 대기업 현직자에게 탈락 이유를 확인해보세요.';

const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/bigfirm',
  },
  openGraph: {
    type: 'website',
    title,
    url: '/bigfirm',
    description,
    siteName: '렛츠커리어',
    locale: 'ko_KR',
    // openGraph 를 덮어쓰면 레이아웃의 기본 이미지가 빠지므로 같은 이미지를 다시 둔다
    images: [
      {
        url: 'https://letsintern-bucket.s3.ap-northeast-2.amazonaws.com/banner/popup/%E1%84%85%E1%85%A6%E1%86%BA%E1%84%8E%E1%85%B3%E1%84%8F%E1%85%A5%E1%84%85%E1%85%B5%E1%84%8B%E1%85%A5%20%E1%84%85%E1%85%A9%E1%84%80%E1%85%A9%20og_image%201200_630.png',
      },
    ],
  },
};

const SLUG = 'bigfirm';

// 어드민에서 올린 HTML 이 노출 중이면 그 제목·설명을 쓴다
export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage(SLUG);
  if (!page?.title) return metadata;
  const pageDescription = page.description ?? description;
  return {
    ...metadata,
    title: page.title,
    description: pageDescription,
    openGraph: {
      ...metadata.openGraph,
      title: page.title,
      description: pageDescription,
    },
  };
}

// 멘토 프로필 사진은 서버에서 받아 한 시간마다 새로 만든다
export const revalidate = 3600;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ frame?: string }>;
}) {
  const page = await getStaticPage(SLUG);
  if (!page) return <BigfirmPage />;

  // [POC] 페이지 길이 방식 비교용. 하나로 정하면 쿼리를 없앤다
  const mode = (await searchParams).frame === 'viewport' ? 'viewport' : 'auto';
  return (
    <StaticPageFrame
      slug={SLUG}
      title={page.title ?? title}
      mode={mode}
      html={prepareStaticHtml(page.html, { rewriteVh: mode === 'auto' })}
    />
  );
}
